#!/usr/bin/env python3
"""Google Search Console operations for Golden Wings, using Google's REST API.

API schema: https://searchconsole.googleapis.com/$discovery/rest?version=v1
Credentials stay outside reports. No third-party Python packages are required.
"""
import argparse
import csv
import datetime as dt
import json
import os
from pathlib import Path
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
STATE = ROOT / '.wrangler' / 'search-console'
ORIGIN = 'https://golden-wings-robyn.com'
API = 'https://searchconsole.googleapis.com/'
SCOPES = {'https://www.googleapis.com/auth/webmasters', 'https://www.googleapis.com/auth/webmasters.readonly'}


class ConsoleError(Exception):
    pass


def save(name, data):
    STATE.mkdir(parents=True, exist_ok=True)
    path = STATE / name
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    return path


def environment(name):
    value = os.environ.get(name)
    if not value and os.name == 'nt':
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as key:
                value = winreg.QueryValueEx(key, name)[0]
        except FileNotFoundError:
            pass
    return value


def http_json(url, method='GET', body=None, token=None, form=False):
    headers = {'Accept': 'application/json', 'User-Agent': 'GoldenWings-SearchConsole/1.0'}
    data = None
    if body is not None:
        headers['Content-Type'] = 'application/x-www-form-urlencoded' if form else 'application/json'
        data = (urllib.parse.urlencode(body) if form else json.dumps(body)).encode('utf-8')
    if token:
        if urllib.parse.urlsplit(url).hostname != 'searchconsole.googleapis.com':
            raise ConsoleError('Refusing to send the Search Console token to another host.')
        headers['Authorization'] = 'Bearer ' + token
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, data=data, headers=headers, method=method)
            with urllib.request.urlopen(request, timeout=40) as response:
                raw = response.read()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as error:
            if error.code in (429, 500, 502, 503, 504) and attempt < 3:
                time.sleep(2 ** attempt)
                continue
            try:
                detail = json.loads(error.read()).get('error', {})
                message = detail.get('message', detail.get('error_description', str(detail))) if isinstance(detail, dict) else str(detail)
            except (ValueError, AttributeError):
                message = error.reason
            if token:
                message = str(message).replace(token, '[redacted]')
            raise ConsoleError(f'Google API HTTP {error.code}: {message}') from None
        except urllib.error.URLError as error:
            raise ConsoleError(f'Could not reach Google API: {error.reason}') from None


def access_token(args):
    token = environment(args.token_env)
    if args.token_file:
        token = Path(args.token_file).read_text(encoding='utf-8').strip()
    if token:
        if token.startswith('AIza'):
            raise ConsoleError('This is a Google API key. Search Console requires an OAuth access token with the webmasters scope.')
        if token.startswith('Bearer '):
            token = token[7:]
        return token
    credential_path = Path(args.credentials) if args.credentials else STATE / 'credentials.json'
    if not credential_path.exists() and not args.credentials:
        credential_path = Path(os.environ.get('APPDATA', str(Path.home() / '.config'))) / 'gcloud' / 'application_default_credentials.json'
    if not credential_path.exists():
        raise ConsoleError(f'No credential available. Set {args.token_env}, use --token-file, or use --credentials with an authorized-user OAuth JSON file.')
    credentials = json.loads(credential_path.read_text(encoding='utf-8'))
    if credentials.get('refresh_token'):
        required = ('client_id', 'client_secret', 'refresh_token')
        if not all(credentials.get(key) for key in required):
            raise ConsoleError('OAuth credential JSON needs client_id, client_secret, and refresh_token.')
        response = http_json('https://oauth2.googleapis.com/token', 'POST',
                             {key: credentials[key] for key in required} | {'grant_type': 'refresh_token'}, form=True)
        if response.get('scope') and not SCOPES.intersection(response['scope'].split()):
            raise ConsoleError('The saved Google login works but lacks Search Console permission. Authorize the webmasters scope; cloud-platform alone is insufficient.')
        return response['access_token']
    if credentials.get('access_token'):
        return credentials['access_token']
    raise ConsoleError('Unsupported credential JSON; use an OAuth access token or authorized-user refresh credentials.')


class SearchConsole:
    def __init__(self, token):
        self.token = token

    def request(self, path, method='GET', body=None):
        return http_json(API + path, method, body, self.token)

    def select_property(self, requested=None):
        sites = self.request('webmasters/v3/sites').get('siteEntry', [])
        relevant = [site for site in sites if 'golden-wings-robyn.com' in site['siteUrl']]
        save('properties.json', relevant)
        if requested:
            choices = [requested]
        else:
            choices = ['sc-domain:golden-wings-robyn.com', ORIGIN + '/', 'https://www.golden-wings-robyn.com/']
        for choice in choices:
            match = next((s for s in relevant if s['siteUrl'] == choice and s.get('permissionLevel') != 'siteUnverifiedUser'), None)
            if match:
                return match
        raise ConsoleError('The signed-in account has no verified matching property. Available Golden Wings properties: ' + json.dumps(relevant))

    @staticmethod
    def site_path(site):
        return 'webmasters/v3/sites/' + urllib.parse.quote(site, safe='')


def read_urls(args):
    path = Path(args.sitemap_file)
    if not path.exists():
        raise ConsoleError(f'Sitemap not found: {path}. Run npm run build:production first.')
    root = ET.fromstring(path.read_text(encoding='utf-8'))
    if root.tag.split('}')[-1] != 'urlset':
        raise ConsoleError('Expected a URL sitemap, not a sitemap index.')
    urls = list(dict.fromkeys(element.text.strip() for element in root.iter() if element.tag.split('}')[-1] == 'loc' and element.text))
    if not urls:
        raise ConsoleError('The sitemap contains no URLs.')
    if any(urllib.parse.urlsplit(url).hostname not in ('golden-wings-robyn.com', 'www.golden-wings-robyn.com') for url in urls):
        raise ConsoleError('The sitemap contains an unexpected host.')
    return urls


def inspect(client, site, urls):
    if not site.startswith('sc-domain:') and any(not url.startswith(site) for url in urls):
        raise ConsoleError('The selected URL-prefix property does not cover all sitemap URLs. Use the domain property or the matching canonical-host property.')
    rows = []
    results = []
    for index, url in enumerate(urls, 1):
        result = client.request('v1/urlInspection/index:inspect', 'POST', {'inspectionUrl': url, 'siteUrl': site, 'languageCode': 'en-US'})
        results.append({'url': url, **result})
        details = result.get('inspectionResult', {})
        status = details.get('indexStatusResult', {})
        rows.append({'url': url, **{key: status.get(key, '') for key in (
            'verdict', 'coverageState', 'robotsTxtState', 'indexingState', 'pageFetchState',
            'lastCrawlTime', 'googleCanonical', 'userCanonical')},
            'inspectionLink': details.get('inspectionResultLink', '')})
        # Save progress after every response, including when a later request fails.
        save('inspections.json', {'property': site, 'checkedAt': dt.datetime.now(dt.timezone.utc).isoformat(), 'results': results})
        with (STATE / 'inspections.csv').open('w', newline='', encoding='utf-8-sig') as output:
            writer = csv.DictWriter(output, fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)
        print(f'[{index}/{len(urls)}] {url}: {status.get("coverageState", "No index status returned")}', flush=True)
        time.sleep(0.2)
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['status', 'audit', 'submit', 'performance'])
    parser.add_argument('--property', help='Existing domain or URL-prefix property; detected by default.')
    parser.add_argument('--token-env', default='GOOGLE_SEARCH_CONSOLE_ACCESS_TOKEN')
    parser.add_argument('--token-file', help='Local file containing an OAuth access token, never an API key.')
    parser.add_argument('--credentials', help='Local authorized-user OAuth JSON, kept outside version control.')
    parser.add_argument('--sitemap-file', default=str(ROOT / '.wrangler' / 'production-assets' / 'sitemap.xml'))
    parser.add_argument('--sitemap-url', default=ORIGIN + '/sitemap.xml')
    parser.add_argument('--limit', type=int, default=200, help='Maximum URL inspections in this run.')
    parser.add_argument('--start-date', type=dt.date.fromisoformat)
    parser.add_argument('--end-date', type=dt.date.fromisoformat)
    args = parser.parse_args()
    if args.limit < 1:
        parser.error('--limit must be positive')
    client = SearchConsole(access_token(args))
    property_info = client.select_property(args.property)
    site = property_info['siteUrl']
    path = client.site_path(site)
    print(f'Property: {site} ({property_info.get("permissionLevel", "unknown")})')
    if args.command == 'status':
        sitemaps = client.request(path + '/sitemaps')
        report = save('status.json', {'property': property_info, 'sitemaps': sitemaps})
        print(json.dumps(sitemaps, indent=2))
        print(f'Report: {report}')
    elif args.command == 'submit':
        if args.sitemap_url != ORIGIN + '/sitemap.xml':
            raise ConsoleError('This helper submits only the Golden Wings production sitemap.')
        if not site.startswith('sc-domain:') and not args.sitemap_url.startswith(site):
            raise ConsoleError('The sitemap URL is outside this URL-prefix property.')
        client.request(path + '/sitemaps/' + urllib.parse.quote(args.sitemap_url, safe=''), 'PUT')
        result = client.request(path + '/sitemaps')
        save('sitemap-submission.json', {'submittedAt': dt.datetime.now(dt.timezone.utc).isoformat(), 'property': site, 'sitemap': args.sitemap_url, 'result': result})
        print('Sitemap submission accepted by Google; this does not guarantee crawling or indexing.')
    elif args.command == 'audit':
        urls = read_urls(args)
        rows = inspect(client, site, urls[:args.limit])
        print(json.dumps({'inspected': len(rows), 'remaining': max(0, len(urls) - len(rows)), 'csv': str(STATE / 'inspections.csv')}))
    else:
        end = args.end_date or dt.date.today() - dt.timedelta(days=3)
        start = args.start_date or end - dt.timedelta(days=27)
        if start > end:
            raise ConsoleError('--start-date must not be after --end-date.')
        report = {'property': site, 'startDate': str(start), 'endDate': str(end), 'reports': {}}
        for dimension in ['PAGE', 'QUERY']:
            report['reports'][dimension.lower()] = client.request(path + '/searchAnalytics/query', 'POST',
                {'startDate': str(start), 'endDate': str(end), 'dimensions': [dimension], 'rowLimit': 25000, 'dataState': 'FINAL'})
        location = save('performance.json', report)
        print(f'Performance report: {location}')


if __name__ == '__main__':
    try:
        main()
    except (ConsoleError, OSError, ValueError, ET.ParseError) as error:
        print(f'ERROR: {error}', file=sys.stderr)
        sys.exit(1)
