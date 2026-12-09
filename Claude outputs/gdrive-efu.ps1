# gdrive-efu.ps1
# One flat sweep of the whole Google Drive account (1,000 files per call),
# then rebuilds full paths locally and writes an Everything file list (EFU).
# Uses the sign-in the rclone remote already has. Nothing on Drive is changed.
#
# Run:  pwsh -File gdrive-efu.ps1
param(
  [string]$Remote = 'cms',
  [string]$Out    = 'D:\tools\gdrive.efu'
)

# Drive letter -> Drive folder ID. 'root' means My Drive.
$roots = [ordered]@{
  G = 'root'
  M = '13ifVZtq6LfGO8X5vi7SFtr2nzBRl0Vox'
  N = '1_TTiLuvgVpswgZnDMZpKkgwpofxnDDBu'
  O = '1ZxK7PVFi-E6Z6uUnCeKMPdNkWrRavspf'
  P = '1r3V_5NnMVfacTQodxaFhGepW3Sctn_vq'
  Q = '1CWGohWwX4xdCaIRRdfqeDpioO64htRtM'
  R = '1IHBmShIRMaIJwcBBjV9W7Gq0_8palxpk'
  S = '1uunhlT0X_IdBmC0C5q4ImhT7HnkV3BtL'
  T = '1LwBVzjl7anOc3p7avFoMG6uxrl9UiGFK'
}

# Google-native files show up in the rclone mount with these extensions.
$exportExt = @{
  'application/vnd.google-apps.document'     = '.docx'
  'application/vnd.google-apps.spreadsheet'  = '.xlsx'
  'application/vnd.google-apps.presentation' = '.pptx'
  'application/vnd.google-apps.drawing'      = '.svg'
}
$folderType = 'application/vnd.google-apps.folder'

function Get-Headers {
  # 'rclone about' makes rclone refresh its sign-in if it has expired.
  rclone about "${Remote}:" *> $null
  $cfg = rclone config dump | Out-String | ConvertFrom-Json
  $tok = ($cfg.$Remote.token | ConvertFrom-Json).access_token
  if (-not $tok) { throw "No sign-in found for rclone remote '$Remote'." }
  @{ Authorization = "Bearer $tok" }
}

function Invoke-Drive([string]$Url) {
  for ($try = 1; $try -le 6; $try++) {
    try {
      return Invoke-RestMethod -Uri $Url -Headers $script:headers
    } catch {
      $code = 0
      if ($_.Exception.Response) { $code = [int]$_.Exception.Response.StatusCode }
      if ($code -eq 401) { $script:headers = Get-Headers }
      elseif ($try -eq 6) { throw }
      Start-Sleep -Seconds ([math]::Min(30, 2 * $try))
    }
  }
}

$sw = [System.Diagnostics.Stopwatch]::StartNew()
$script:headers = Get-Headers

# Which real ID is "My Drive"
$rootId = (Invoke-Drive 'https://www.googleapis.com/drive/v3/files/root?fields=id').id
$letterOf = @{}
foreach ($k in $roots.Keys) {
  $id = if ($roots[$k] -eq 'root') { $rootId } else { $roots[$k] }
  $letterOf[$id] = $k
}

# ---- 1. Flat sweep: every file and folder in the account ----
$items = [System.Collections.Generic.Dictionary[string, object[]]]::new()
$base  = 'https://www.googleapis.com/drive/v3/files?pageSize=1000&q=trashed%3Dfalse' +
         '&fields=nextPageToken,files(id,name,parents,size,modifiedTime,mimeType)'
$page  = $null
do {
  $url = $base
  if ($page) { $url += '&pageToken=' + [uri]::EscapeDataString($page) }
  $r = Invoke-Drive $url
  foreach ($f in $r.files) {
    $parent = if ($f.parents) { $f.parents[0] } else { $null }
    # name, parent, size, modified, type
    $items[$f.id] = @($f.name, $parent, $f.size, $f.modifiedTime, $f.mimeType)
  }
  $page = $r.nextPageToken
  Write-Host ("`r{0:N0} items listed   {1:hh\:mm\:ss}" -f $items.Count, $sw.Elapsed) -NoNewline
} while ($page)
Write-Host ''

# ---- 2. Rebuild paths locally ----
$pathOf = [System.Collections.Generic.Dictionary[string, string]]::new()
function Resolve-DrivePath([string]$Id) {
  # Walk up the parent chain until a known root (or a dead end) is reached.
  $chain = [System.Collections.Generic.List[string]]::new()
  $cur = $Id
  $prefix = $null
  while ($true) {
    if (-not $cur) { break }
    if ($script:letterOf.ContainsKey($cur)) { $prefix = $script:letterOf[$cur] + ':'; break }
    if ($script:pathOf.ContainsKey($cur))   { $prefix = $script:pathOf[$cur]; break }
    if (-not $script:items.ContainsKey($cur)) { break }
    if ($chain.Count -gt 512) { break }
    $chain.Add($cur)
    $cur = $script:items[$cur][1]
  }
  # Fill in every folder on the way back down, so each is worked out once.
  for ($i = $chain.Count - 1; $i -ge 0; $i--) {
    $cid = $chain[$i]
    if ($null -eq $prefix) { $script:pathOf[$cid] = $null; continue }
    $name = ([string]$script:items[$cid][0]).Replace('/', [string][char]0xFF0F)
    $prefix = $prefix + '\' + $name
    $script:pathOf[$cid] = $prefix
  }
  if ($script:pathOf.ContainsKey($Id)) { return $script:pathOf[$Id] }
  return $null
}

# ---- 3. Write the file list ----
$tmp = "$Out.tmp"
$w = [System.IO.StreamWriter]::new($tmp, $false, [System.Text.UTF8Encoding]::new($false))
$w.WriteLine('Filename,Size,Date Modified')
$written = 0
foreach ($id in $items.Keys) {
  if ($letterOf.ContainsKey($id)) { continue }
  $p = Resolve-DrivePath $id
  if (-not $p) { continue }          # not under My Drive or one of the computers
  $it = $items[$id]
  $type = [string]$it[4]
  $size = [string]$it[2]
  if ($type -eq $folderType) { $p += '\'; $size = '' }
  elseif ($exportExt.ContainsKey($type)) { $p += $exportExt[$type]; $size = '' }
  $when = $it[3]
  if ($when -is [datetime]) { $when = $when.ToLocalTime().ToString('yyyy-MM-ddTHH:mm:ss') }
  $w.WriteLine('"' + $p.Replace('"', '""') + '",' + $size + ',' + [string]$when)
  $written++
}
$w.Close()
Copy-Item $tmp $Out -Force
Remove-Item $tmp

Write-Host ("{0:N0} entries written to {1} in {2:hh\:mm\:ss}" -f $written, $Out, $sw.Elapsed)
