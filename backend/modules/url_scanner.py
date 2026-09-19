import requests
import socket
import ssl
import dns.resolver
import builtwith
from urllib.parse import urlparse

def scan_url(url):
    results = {}

    # ── 1. HTTPS Check ──────────────────────────────
    results['uses_https'] = url.startswith('https://')

    # ── 2. HTTP Security Headers ─────────────────────
    try:
        response = requests.get(url, timeout=10)
        headers = response.headers

        results['headers'] = {
            'X-Frame-Options':           headers.get('X-Frame-Options', 'Missing'),
            'X-XSS-Protection':          headers.get('X-XSS-Protection', 'Missing'),
            'Content-Security-Policy':   headers.get('Content-Security-Policy', 'Missing'),
            'Strict-Transport-Security': headers.get('Strict-Transport-Security', 'Missing'),
            'X-Content-Type-Options':    headers.get('X-Content-Type-Options', 'Missing'),
            'Referrer-Policy':           headers.get('Referrer-Policy', 'Missing'),
        }

        results['status_code'] = response.status_code

    except requests.exceptions.RequestException as e:
        results['error'] = str(e)
        return results

    # ── 3. SSL Certificate ───────────────────────────
    try:
        hostname = urlparse(url).hostname
        context = ssl.create_default_context()
        with socket.create_connection((hostname, 443), timeout=10) as sock:
            with context.wrap_socket(sock, server_hostname=hostname) as ssock:
                cert = ssock.getpeercert()
                results['ssl'] = {
                    'valid':   True,
                    'expires': cert['notAfter'],
                    'issuer':  dict(x[0] for x in cert['issuer'])
                }
    except Exception as e:
        results['ssl'] = {
            'valid': False,
            'error': str(e)
        }

    # ── 4. DNS Records ───────────────────────────────
    try:
        hostname = urlparse(url).hostname
        dns_results = {}

        for record_type in ['A', 'MX', 'TXT', 'NS']:
            try:
                answers = dns.resolver.resolve(hostname, record_type)
                dns_results[record_type] = [str(r) for r in answers]
            except:
                dns_results[record_type] = []

        results['dns'] = dns_results

    except Exception as e:
        results['dns'] = {'error': str(e)}

    # ── 5. Exposed Files ─────────────────────────────
    exposed = {}
    paths_to_check = [
        '/robots.txt',
        '/sitemap.xml',
        '/.env',
        '/admin',
        '/login',
        '/phpinfo.php'
    ]

    for path in paths_to_check:
        try:
            r = requests.get(url + path, timeout=5)
            exposed[path] = {
                'status': r.status_code,
                'found':  r.status_code == 200 and len(r.content) > 500 and url in r.url
            }
        except:
            exposed[path] = {'found': False}

    results['exposed_files'] = exposed

    # ── 6. Technology Fingerprinting ─────────────────
    try:
        tech = builtwith.parse(url)
        results['technologies'] = tech
    except Exception as e:
        results['technologies'] = {'error': str(e)}

    return results