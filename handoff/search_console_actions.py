"""Live evidence and specific remediation for the Search Console runner."""
import json
import os
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import urllib.parse
import urllib.request
import urllib.robotparser

ORIGIN = 'https://golden-wings-robyn.com'
DOCS = 'https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl'


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonical, self.robots, self.links = [], [], []
        self.title, self.in_title = '', False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'link' and attrs.get('rel', '').lower() == 'canonical':
            self.canonical.append(attrs.get('href', ''))
        if tag == 'meta' and attrs.get('name', '').lower() in ('robots', 'googlebot'):
            self.robots.append(attrs.get('content', ''))
        if tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])
        if tag == 'title':
            self.in_title = True

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, text):
        if self.in_title:
            self.title += text


def live_diagnostics(state, urls):
    input_path = state / 'live-check-input.json'
    input_path.write_text(json.dumps(urls + [ORIGIN + '/robots.txt']), encoding='utf-8')
    if os.name == 'nt':
        # Input travels through a JSON file, not through shell interpolation.
        command = """$ErrorActionPreference='Stop'
$urls=Get-Content -LiteralPath $env:GW_SEARCH_INPUT -Raw | ConvertFrom-Json
$out=foreach($url in $urls){
 try{$r=Invoke-WebRequest -UseBasicParsing -Uri $url; [pscustomobject]@{url=$url;status=[int]$r.StatusCode;final=$r.BaseResponse.RequestMessage.RequestUri.AbsoluteUri;html=[string]$r.Content;robotsHeader=($r.Headers['X-Robots-Tag'] -join ',')}}
 catch{[pscustomobject]@{url=$url;status=0;error=$_.Exception.Message}}
}
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
[Console]::Write(($out | ConvertTo-Json -Depth 5))"""
        result = subprocess.run(['pwsh', '-NoProfile', '-Command', command], env=os.environ | {'GW_SEARCH_INPUT': str(input_path)}, capture_output=True, check=True)
        raw = json.loads(result.stdout.decode('utf-8-sig'))
    else:
        raw = []
        for url in urls + [ORIGIN + '/robots.txt']:
            try:
                with urllib.request.urlopen(url, timeout=40) as response:
                    raw.append({'url': url, 'status': response.status, 'final': response.url, 'html': response.read().decode('utf-8'), 'robotsHeader': response.headers.get('X-Robots-Tag', '')})
            except OSError as error:
                raw.append({'url': url, 'status': 0, 'error': str(error)})
    (state / 'live-pages.json').write_text(json.dumps(raw, indent=2), encoding='utf-8')
    robots = next(r for r in raw if r['url'] == ORIGIN + '/robots.txt')
    robot_parser = urllib.robotparser.RobotFileParser()
    if robots['status'] == 200:
        robot_parser.parse(robots['html'].splitlines())
    inbound, pages = defaultdict(set), {}
    for row in raw:
        url = row['url']
        if url not in urls:
            continue
        page = Page()
        page.feed(row.get('html', ''))
        pages[url] = {'status': row['status'], 'final': row.get('final'), 'canonical': page.canonical,
                      'robots': page.robots, 'robotsHeader': row.get('robotsHeader', ''), 'title': page.title,
                      'robotsAllowed': robot_parser.can_fetch('Googlebot', url) if robots['status'] == 200 else None}
        for href in page.links:
            target = urllib.parse.urlsplit(urllib.parse.urljoin(url, href))
            if target.hostname not in ('golden-wings-robyn.com', 'www.golden-wings-robyn.com'):
                continue
            path = target.path.removesuffix('.html').rstrip('/')
            if path == '/index':
                path = ''
            destination = ORIGIN + (path or '/')
            if destination != url:
                inbound[destination].add(url)
    for url, page in pages.items():
        page['inboundFrom'] = sorted(inbound[url])
    (state / 'live-diagnostics.json').write_text(json.dumps(pages, indent=2), encoding='utf-8')
    return pages


def action_for(row, live):
    url = row['url']
    slug = urllib.parse.urlsplit(url).path.strip('/') or 'index'
    source = slug + '.html'
    fixes = []
    if live['status'] != 200:
        fixes.append(f'Restore {source} in the production export and deploy; the live request failed (status {live["status"]}).')
    if live['final'] and live['final'] != url:
        fixes.append(f'Replace {url} in the sitemap and internal links with its final destination {live["final"]}.')
    if live['canonical'] != [url]:
        fixes.append(f'Set exactly one canonical in {source} to {url}; rebuild and deploy the production package.')
    if any('noindex' in value.lower() or value.lower().strip() == 'none' for value in live['robots'] + [live['robotsHeader']]):
        fixes.append(f'If this is a public search page, remove its noindex directive in {source} or the X-Robots-Tag response header, then deploy.')
    if live['robotsAllowed'] is False:
        fixes.append(f'Remove the robots.txt rule blocking Googlebot from {urllib.parse.urlsplit(url).path}, then deploy.')
    if live['title'].strip().lower() in ('', 'null', 'golden-wings-robyn'):
        fixes.append(f'In Bootstrap Studio, open {source} > Page Properties and replace the title "{live["title"]}" with a descriptive title for that page.')
    if not live['inboundFrom']:
        fixes.append(f'Add a visible <a href="/{slug}"> link from the intended parent/gallery page in Bootstrap Studio, then export and deploy. No other page in this sitemap currently links here. If this page is a draft, set noindex instead; the build will omit it from the sitemap.')
    if fixes:
        return {'category': 'Site edits required', 'actions': fixes, 'sourceFile': source}
    if row['verdict'] == 'PASS':
        return {'category': 'Indexed; no action', 'actions': ['Keep this URL, its canonical, and its internal links unchanged.']}
    if row['coverageState'] == 'Page with redirect':
        explanation = 'The live page now returns 200 at this exact URL with a matching canonical. Google is reporting an older redirect. Do not add a redirect or remove the page based on that old result.'
    else:
        explanation = 'The live page returns 200, permits indexing, has a matching canonical, is in the sitemap, and is linked from another sitemap page. No current HTTP, canonical, robots, or internal-discovery blocker was found.'
    return {'category': 'Ready for Google crawl', 'actions': [explanation,
        'The repair command resubmits the live sitemap for these pages together. For faster attention to a priority page, open its inspection link below, select TEST LIVE URL, then REQUEST INDEXING once.'],
        'inspectionLink': row.get('inspectionLink'), 'linkedFrom': live['inboundFrom'][:3]}


def write_action_report(state, rows, live, summary, performance):
    actions = [{'url': row['url'], 'googleStatus': row['coverageState'], 'live': live[row['url']], **action_for(row, live[row['url']])} for row in rows]
    (state / 'actions.json').write_text(json.dumps(actions, indent=2), encoding='utf-8')
    counts = {category: sum(a['category'] == category for a in actions) for category in ('Site edits required', 'Ready for Google crawl', 'Indexed; no action')}
    summary['actionCounts'] = counts
    (state / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    lines = ['# Golden Wings: fixes and next actions', '', f'Checked {len(rows)} published sitemap URLs against the live site and Google Search Console.', '', '## What to do', '']
    lines += [f'- {category}: {count} pages.' for category, count in counts.items()]
    receipt = state / 'repair-receipt.json'
    if receipt.exists():
        repair = json.loads(receipt.read_text(encoding='utf-8'))
        lines += ['', '## Completed Search Console cleanup', '', f'At {repair["completedAt"]}, resubmitted {repair["sitemap"]} and removed {len(repair["removed"])} obsolete sitemap registrations.']
        lines += [f'- Removed registration: {url}' for url in repair['removed']]
        lines += [f'- Before-state backup: {repair["backup"]}']
    else:
        lines += ['', 'Run the same command with `repair` to resubmit the current sitemap and remove the three known obsolete sitemap registrations.']
    for category in ('Site edits required', 'Ready for Google crawl', 'Indexed; no action'):
        lines += ['', '## ' + category, '']
        for action in actions:
            if action['category'] != category:
                continue
            if category == 'Indexed; no action':
                lines.append('- ' + action['url'])
                continue
            lines += ['### ' + action['url'], '', 'Google currently reports: ' + action['googleStatus'] + '.', '']
            lines += [f'{i}. {text}' for i, text in enumerate(action['actions'], 1)]
            if action.get('inspectionLink'):
                lines += ['', f'[Open this page in Google URL Inspection]({action["inspectionLink"]})']
            if action.get('linkedFrom'):
                lines += ['', 'Existing incoming link: ' + action['linkedFrom'][0]]
    lines += ['', '## Why these actions', '', f'[Google recommends sitemap submission for many URLs, and URL Inspection for individual crawl requests.]({DOCS})',
              'The standard Search Console API has no REQUEST INDEXING endpoint. Sitemap submission is the automated bulk action; the individual request uses Google\'s interface.',
              '', f'Performance period: {performance["startDate"]} through {performance["endDate"]}. Details: performance.json.', '']
    (state / 'report.md').write_text('\n'.join(lines), encoding='utf-8')
    return counts
