import re

# ── Language Detection ───────────────────────────────────────────────
def detect_language(code):
    patterns = {
        'PHP':        [r'<\?php', r'\$_GET', r'\$_POST', r'mysqli_', r'echo\s'],
        'Python':     [r'def\s+\w+\s*\(', r'import\s+\w+', r'from\s+\w+\s+import', r'flask', r'django'],
        'JavaScript': [r'const\s+\w+', r'let\s+\w+', r'function\s+\w+', r'require\(', r'express'],
        'Java':       [r'public\s+class', r'System\.out', r'import\s+java', r'void\s+main'],
        'SQL':        [r'SELECT\s+', r'INSERT\s+INTO', r'UPDATE\s+', r'DELETE\s+FROM'],
    }
    scores = {lang: 0 for lang in patterns}
    for lang, pats in patterns.items():
        for pat in pats:
            if re.search(pat, code, re.IGNORECASE):
                scores[lang] += 1
    detected = max(scores, key=scores.get)
    return detected if scores[detected] > 0 else 'Unknown'


# ── Input Points Extractor ───────────────────────────────────────────
def extract_inputs(code):
    patterns = [
        # PHP
        r'\$_GET\s*\[\s*[\'"](\w+)[\'"]\s*\]',
        r'\$_POST\s*\[\s*[\'"](\w+)[\'"]\s*\]',
        r'\$_REQUEST\s*\[\s*[\'"](\w+)[\'"]\s*\]',
        r'\$_FILES\s*\[\s*[\'"](\w+)[\'"]\s*\]',
        # Python Flask
        r'request\.args\.get\s*\(\s*[\'"](\w+)[\'"]\s*\)',
        r'request\.form\.get\s*\(\s*[\'"](\w+)[\'"]\s*\)',
        r'request\.json\.get\s*\(\s*[\'"](\w+)[\'"]\s*\)',
        r'request\.files\.get\s*\(\s*[\'"](\w+)[\'"]\s*\)',
        # JavaScript/Node
        r'req\.body\.(\w+)',
        r'req\.query\.(\w+)',
        r'req\.params\.(\w+)',
        # Java
        r'getParameter\s*\(\s*[\'"](\w+)[\'"]\s*\)',
    ]
    inputs = []
    for pat in patterns:
        matches = re.findall(pat, code, re.IGNORECASE)
        inputs.extend(matches)
    return list(set(inputs))


# ── Database Query Extractor ─────────────────────────────────────────
def extract_db_queries(code):
    findings = []

    # Raw SQL strings
    sql_patterns = [
        r'["\'].*?(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER).*?["\']',
        r'(SELECT|INSERT|UPDATE|DELETE)\s+.*?(FROM|INTO|SET|WHERE)\s+\w+',
    ]
    for pat in sql_patterns:
        matches = re.findall(pat, code, re.IGNORECASE | re.DOTALL)
        if matches:
            findings.append("Raw SQL queries detected")
            break

    # Check for string concatenation in queries (SQLi risk)
    concat_patterns = [
        r'["\'].*?(SELECT|INSERT|UPDATE|DELETE).*?\$\w+',   # PHP variable in SQL
        r'["\'].*?(SELECT|INSERT|UPDATE|DELETE).*?\+\s*\w+', # JS/Java concat
        r'f["\'].*?(SELECT|INSERT|UPDATE|DELETE).*?\{',      # Python f-string
        r'%s.*?(SELECT|INSERT|UPDATE|DELETE)',                # Python % format
    ]
    for pat in concat_patterns:
        if re.search(pat, code, re.IGNORECASE | re.DOTALL):
            findings.append("User input directly concatenated into SQL query — SQL Injection risk")
            break

    # ORM usage (safer)
    if re.search(r'\.(filter|query|where|findOne|findAll)\s*\(', code, re.IGNORECASE):
        findings.append("ORM usage detected — generally safer but verify input validation")

    return findings if findings else ["No direct database queries detected"]


# ── Authentication Logic Extractor ──────────────────────────────────
def extract_auth(code):
    findings = []

    # Password hashing check
    hashing = [r'bcrypt', r'password_hash', r'hashlib', r'sha256', r'argon2', r'scrypt', r'pbkdf2']
    if any(re.search(p, code, re.IGNORECASE) for p in hashing):
        findings.append("Password hashing detected — good practice")
    else:
        if re.search(r'password|passwd|pwd', code, re.IGNORECASE):
            findings.append("Password handling found but NO hashing detected — plaintext password risk")

    # Plaintext comparison
    if re.search(r'==\s*\$?password|password\s*==', code, re.IGNORECASE):
        findings.append("Direct password comparison detected — use secure hash comparison instead")

    # Session handling
    if re.search(r'session_start|session\[|\.session\[|req\.session', code, re.IGNORECASE):
        findings.append("Session management detected")

    # JWT
    if re.search(r'jwt|JsonWebToken|Bearer', code, re.IGNORECASE):
        findings.append("JWT authentication detected")

    # Hardcoded credentials
    if re.search(r'(password|passwd|pwd|secret)\s*=\s*["\'][^"\']{3,}["\']', code, re.IGNORECASE):
        findings.append("Hardcoded credential value detected — critical security risk")

    return findings if findings else ["No authentication logic detected"]


# ── File Operation Extractor ─────────────────────────────────────────
def extract_file_ops(code):
    findings = []
    patterns = {
        "File read detected":         [r'file_get_contents', r'fopen.*r', r'open\(.*r', r'fs\.readFile', r'FileReader'],
        "File write detected":        [r'file_put_contents', r'fopen.*w', r'open\(.*w', r'fs\.writeFile'],
        "File upload detected":       [r'\$_FILES', r'move_uploaded_file', r'request\.files', r'multer', r'multipart'],
        "File deletion detected":     [r'unlink\(', r'os\.remove', r'fs\.unlink', r'File\.delete'],
        "Directory traversal risk":   [r'\.\./|\.\.\\\\', r'path\.join.*input', r'__dir__.*input'],
        "File inclusion risk":        [r'include\s*\(', r'require\s*\(', r'include_once', r'require_once'],
    }
    for finding, pats in patterns.items():
        if any(re.search(p, code, re.IGNORECASE) for p in pats):
            findings.append(finding)
    return findings if findings else ["No file operations detected"]


# ── Secret / Hardcoded Value Finder ─────────────────────────────────
def find_secrets(code):
    findings = []
    patterns = {
        "Hardcoded API key":      r'(api_key|apikey|api-key)\s*=\s*["\'][A-Za-z0-9_\-]{10,}["\']',
        "Hardcoded password":     r'(password|passwd|pwd)\s*=\s*["\'][^"\']{3,}["\']',
        "Hardcoded secret":       r'(secret|token|private_key)\s*=\s*["\'][^"\']{5,}["\']',
        "Hardcoded DB string":    r'(mysql|postgresql|mongodb):\/\/\w+:\w+@',
        "AWS key pattern":        r'AKIA[0-9A-Z]{16}',
        "Private key block":      r'-----BEGIN\s+(RSA\s+)?PRIVATE KEY-----',
    }
    for finding, pat in patterns.items():
        if re.search(pat, code, re.IGNORECASE):
            findings.append(finding)
    return findings if findings else ["No hardcoded secrets detected"]


# ── External Call Extractor ──────────────────────────────────────────
def extract_external(code):
    findings = []
    patterns = {
        "HTTP request detected":           [r'curl_exec', r'file_get_contents\s*\(.*http', r'requests\.get', r'requests\.post', r'fetch\s*\(', r'axios', r'urllib'],
        "External command execution":      [r'exec\s*\(', r'system\s*\(', r'shell_exec', r'subprocess', r'os\.system', r'child_process'],
        "Deserialization detected":        [r'unserialize\s*\(', r'pickle\.loads', r'yaml\.load\s*\(', r'JSON\.parse'],
        "XML parsing detected":            [r'simplexml_load', r'DOMDocument', r'xml\.etree', r'XMLParser'],
        "Dynamic code execution detected": [r'\beval\s*\(', r'exec\s*\(.*input', r'Function\s*\('],
    }
    for finding, pats in patterns.items():
        if any(re.search(p, code, re.IGNORECASE) for p in pats):
            findings.append(finding)
    return findings if findings else ["No external calls detected"]


# ── Import / Dependency Extractor ────────────────────────────────────
def extract_imports(code):
    imports = []
    patterns = [
        r'import\s+([\w,\s]+)\s+from',   # JS: import x from
        r'require\s*\(\s*[\'"](\w+)',     # JS: require('x')
        r'import\s+([\w\.]+)',            # Python: import x
        r'from\s+([\w\.]+)\s+import',    # Python: from x import
        r'use\s+([\w\\]+);',             # PHP: use Namespace
        r'import\s+[\w\.]+\.([\w]+);',   # Java: import java.x
        r'#include\s+[<"]([\w\.]+)[>"]', # C/C++: #include
    ]
    for pat in patterns:
        matches = re.findall(pat, code, re.IGNORECASE)
        imports.extend([m.strip() for m in matches if m.strip()])
    return list(set(imports))[:10]


# ── Risk Summary Generator ───────────────────────────────────────────
def generate_risk_summary(findings):
    risk_score = 0
    if "SQL Injection risk"          in str(findings): risk_score += 3
    if "plaintext password"          in str(findings): risk_score += 2
    if "Hardcoded credential"        in str(findings): risk_score += 3
    if "command execution"           in str(findings): risk_score += 3
    if "Hardcoded API key"           in str(findings): risk_score += 2
    if "File upload"                 in str(findings): risk_score += 1
    if "directory traversal"         in str(findings).lower(): risk_score += 2
    if "eval"                        in str(findings): risk_score += 2
    if "Direct password comparison"  in str(findings): risk_score += 2
    if "no hashing"                  in str(findings).lower(): risk_score += 2

    risk_score = min(risk_score, 10)

    if risk_score >= 8:   level = "CRITICAL"
    elif risk_score >= 6: level = "HIGH"
    elif risk_score >= 3: level = "MEDIUM"
    else:                 level = "LOW"

    return risk_score, level


# ── Main Preprocessor ────────────────────────────────────────────────
def preprocess_code(code):
    findings = {
        'language':       detect_language(code),
        'input_points':   extract_inputs(code),
        'db_queries':     extract_db_queries(code),
        'auth_logic':     extract_auth(code),
        'file_ops':       extract_file_ops(code),
        'secrets':        find_secrets(code),
        'external_calls': extract_external(code),
        'dependencies':   extract_imports(code),
    }

    risk_score, risk_level = generate_risk_summary(findings)
    findings['preliminary_risk_score'] = risk_score
    findings['preliminary_risk_level'] = risk_level

    # Run smart filter
    filtered = filter_and_prioritize(findings)
    filtered['preliminary_risk_score'] = risk_score
    filtered['preliminary_risk_level'] = risk_level

    return filtered

def preprocess_multiple_files(files):
    combined = {
        'files_analyzed':  [],
        'languages':       [],
        'input_points':    [],
        'db_queries':      [],
        'auth_logic':      [],
        'file_ops':        [],
        'secrets':         [],
        'external_calls':  [],
        'dependencies':    [],
    }

    for file in files:
        filename = file.get('name', 'unknown')
        content  = file.get('content', '')
        if not content.strip():
            continue

        findings = preprocess_code(content)
        combined['files_analyzed'].append(filename)
        combined['languages'].append(findings['language'])
        combined['input_points'].extend(findings['input_points'])
        combined['db_queries'].extend(findings['db_queries'])
        combined['auth_logic'].extend(findings['auth_logic'])
        combined['file_ops'].extend(findings['file_ops'])
        combined['secrets'].extend(findings['secrets'])
        combined['external_calls'].extend(findings['external_calls'])
        combined['dependencies'].extend(findings['dependencies'])

        combined['languages'] = list(set(combined['languages']))
        combined['input_points']    = list(set(combined['input_points']))
        combined['db_queries']      = list(set(combined['db_queries']))
        combined['auth_logic']      = list(set(combined['auth_logic']))
        combined['file_ops']        = list(set(combined['file_ops']))
        combined['secrets']         = list(set(combined['secrets']))
        combined['external_calls']  = list(set(combined['external_calls']))
        combined['dependencies']    = list(set(combined['dependencies']))[:10]

        risk_score, risk_level = generate_risk_summary(combined)
        combined['preliminary_risk_score'] = risk_score
        combined['preliminary_risk_level'] = risk_level

        # Run smart filter before returning
        filtered = filter_and_prioritize(combined)
        filtered['preliminary_risk_score'] = risk_score
        filtered['preliminary_risk_level'] = risk_level

    return filtered



def filter_and_prioritize(extracted):
    filtered = extracted.copy()

    # ── 1. Remove generic/useless findings ──────────────
    noise = [
        "No direct database queries detected",
        "No file operations detected",
        "No external calls detected",
        "No authentication logic detected",
        "No hardcoded secrets detected",
        "ORM usage detected — generally safer but verify input validation"
    ]

    filtered['db_queries']     = [f for f in extracted['db_queries']     if f not in noise]
    filtered['file_ops']       = [f for f in extracted['file_ops']       if f not in noise]
    filtered['external_calls'] = [f for f in extracted['external_calls'] if f not in noise]
    filtered['auth_logic']     = [f for f in extracted['auth_logic']     if f not in noise]

    # ── 2. Prioritize high risk findings ─────────────────
    HIGH_RISK = [
        "SQL Injection risk",
        "Hardcoded credential",
        "Hardcoded API key",
        "command execution",
        "directory traversal",
        "no hashing",
        "Direct password comparison",
        "eval",
        "File upload",
        "Deserialization",
        "Dynamic code execution",
    ]

    def priority_score(finding):
        for risk in HIGH_RISK:
            if risk.lower() in finding.lower():
                return 0  # highest priority
        return 1  # lower priority

    filtered['db_queries']     = sorted(filtered['db_queries'],     key=priority_score)
    filtered['file_ops']       = sorted(filtered['file_ops'],       key=priority_score)
    filtered['external_calls'] = sorted(filtered['external_calls'], key=priority_score)
    filtered['auth_logic']     = sorted(filtered['auth_logic'],     key=priority_score)
    filtered['secrets']        = sorted(filtered['secrets'],        key=priority_score)

    # ── 3. Drop low risk findings if high risk ones exist ─
    def trim_if_high_risk_exists(findings, max_low=2):
        high = [f for f in findings if priority_score(f) == 0]
        low  = [f for f in findings if priority_score(f) == 1]
        if high:
            return high + low[:max_low]  # keep highs + max 2 lows
        return low

    filtered['db_queries']     = trim_if_high_risk_exists(filtered['db_queries'])
    filtered['file_ops']       = trim_if_high_risk_exists(filtered['file_ops'])
    filtered['external_calls'] = trim_if_high_risk_exists(filtered['external_calls'])
    filtered['auth_logic']     = trim_if_high_risk_exists(filtered['auth_logic'])

    # ── 4. Limit input points to most relevant ────────────
    filtered['input_points'] = filtered['input_points'][:8]

    # ── 5. Remove duplicate dependencies ─────────────────
    filtered['dependencies'] = list(set(filtered['dependencies']))[:8]

    # ── 6. Add a risk summary for the prompt ─────────────
    all_findings = (
        filtered['db_queries'] +
        filtered['file_ops'] +
        filtered['external_calls'] +
        filtered['auth_logic'] +
        filtered['secrets']
    )

    critical_count = sum(1 for f in all_findings if priority_score(f) == 0)
    filtered['critical_finding_count'] = critical_count
    filtered['total_finding_count']    = len(all_findings)

    return filtered