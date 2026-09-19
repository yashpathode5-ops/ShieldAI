import requests
import os

NVD_API_KEY = os.getenv('NVD_API_KEY')
NVD_BASE_URL = "https://services.nvd.nist.gov/rest/json/cves/2.0"

def lookup_cve(cve_id):
    headers = {
        "apiKey": NVD_API_KEY
    }

    params = {
        "cveId": cve_id
    }

    try:
        response = requests.get(NVD_BASE_URL, headers=headers, params=params, timeout=10)

        if response.status_code != 200:
            return {"error": f"NVD API returned status {response.status_code}"}

        data = response.json()

        if data['totalResults'] == 0:
            return {"error": f"No CVE found with ID {cve_id}"}

        cve = data['vulnerabilities'][0]['cve']

        # ── Extract description ──────────────────────
        description = next(
            (d['value'] for d in cve['descriptions'] if d['lang'] == 'en'),
            'No description available'
        )

        # ── Extract CVSS score ───────────────────────
        score = None
        severity = None
        try:
            metrics = cve.get('metrics', {})
            if 'cvssMetricV31' in metrics:
                score    = metrics['cvssMetricV31'][0]['cvssData']['baseScore']
                severity = metrics['cvssMetricV31'][0]['cvssData']['baseSeverity']
            elif 'cvssMetricV2' in metrics:
                score    = metrics['cvssMetricV2'][0]['cvssData']['baseScore']
                severity = metrics['cvssMetricV2'][0]['baseSeverity']
        except:
            pass

        # ── Extract references ───────────────────────
        references = [
            ref['url'] for ref in cve.get('references', [])[:5]
        ]

        # ── Extract affected products ────────────────
        affected = []
        try:
            for config in cve.get('configurations', []):
                for node in config.get('nodes', []):
                    for match in node.get('cpeMatch', []):
                        if match.get('vulnerable'):
                            affected.append(match['criteria'])
        except:
            pass

        return {
            "cve_id":      cve['id'],
            "description": description,
            "published":   cve['published'],
            "modified":    cve['lastModified'],
            "score":       score,
            "severity":    severity,
            "references":  references,
            "affected":    affected[:5]
        }

    except Exception as e:
        return {"error": str(e)}