<#
Uploads every file under a folder to a Cloudflare R2 bucket, keeping the folder structure as the object key.
Run from the repo root so npx finds wrangler. Logs every result; stops on the first failure.

Usage:
  .\handoff\Upload-Assets.ps1
  .\handoff\Upload-Assets.ps1 -Source "index.html.pre-export\assets\video" -Prefix "video"
  .\handoff\Upload-Assets.ps1 -Bucket "some-other-bucket"
#>
param(
    [string]$Bucket = "golden-wings-robyn-media",
    [string]$Source = "index.html.pre-export\assets",
    [string]$Prefix = "assets"
)

$ErrorActionPreference = "Stop"
$Source = (Resolve-Path $Source).Path

$types = @{
    ".webp"="image/webp"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".gif"="image/gif"; 
".svg"="image/svg+xml"; ".ico"="image/x-icon"
    ".mp4"="video/mp4"; ".webm"="video/webm"; ".m4v"="video/mp4"
    ".mp3"="audio/mpeg"; ".wav"="audio/wav"
    ".css"="text/css"; ".js"="text/javascript"; ".html"="text/html"; ".json"="application/json"; 
".txt"="text/plain"; ".vtt"="text/vtt"
    ".woff2"="font/woff2"; ".woff"="font/woff"; ".ttf"="font/ttf"; ".otf"="font/otf"
    ".pdf"="application/pdf"
}

$files = Get-ChildItem -Path $Source -File -Recurse | Where-Object { $_.FullName -notmatch 
'\\(node_modules|\.wrangler|handoff)\\' }
$total = $files.Count
$bytes = ($files | Measure-Object Length -Sum).Sum
Write-Host ("UPLOADING {0} files, {1:N1} MB, from {2} to r2://{3}/{4}/" -f $total, ($bytes / 1MB), $Source, 
$Bucket, $Prefix)

$log = Join-Path $PSScriptRoot ("upload-log-{0}.txt" -f (Get-Date -Format "yyyy-MM-dd-HHmmss"))
$n = 0
foreach ($f in $files) {
    $n++
    $rel = $f.FullName.Substring($Source.Length).TrimStart('\').Replace('\', '/')
    $key = if ($Prefix) { "$Prefix/$rel" } else { $rel }
    $ct = $types[$f.Extension.ToLower()]; if (-not $ct) { $ct = "application/octet-stream" }

    Write-Host ("[{0}/{1}] {2}  ({3:N0} bytes)" -f $n, $total, $key, $f.Length)
    $out = & npx wrangler r2 object put "$Bucket/$key" --file "$($f.FullName)" --content-type $ct --remote 2>&1
    if ($LASTEXITCODE -ne 0) {
        "FAILED  $key`n$out" | Tee-Object -FilePath $log -Append
        throw "Upload failed on $key. Log: $log"
    }
    "OK      $key  $ct  $($f.Length)" | Out-File -FilePath $log -Append
}
Write-Host ("DONE. {0} files uploaded. Log: {1}" -f $total, $log)
