import google.generativeai as genai
import os
import json
from modules.code_analyzer import preprocess_code

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-3.5-flash")

def analyze_code(input_text, input_type="code"):

    if input_type == "code":
        # Run our custom preprocessor first
        extracted = preprocess_code(input_text)

        prompt = f"""
You are a cybersecurity expert. Analyze these extracted security features from a {extracted['language']} codebase.

EXTRACTED SECURITY FEATURES:
- Language: {extracted['language']}
- User Input Points: {extracted['input_points']}
- Database Operations: {extracted['db_queries']}
- Authentication Logic: {extracted['auth_logic']}
- File Operations: {extracted['file_ops']}
- Hardcoded Secrets: {extracted['secrets']}
- External Calls: {extracted['external_calls']}
- Dependencies: {extracted['dependencies']}
- Preliminary Risk Score: {extracted['preliminary_risk_score']}/10

Rules:
- Be concise — one line per point
- Simple clear English
- Be specific to the findings above
- Do not repeat the extracted features verbatim

Respond ONLY in this exact JSON format:
{{
  "summary": "One sentence: what kind of code this is and its biggest security problem.",
  "risk_score": <1-10>,
  "risk_level": "<CRITICAL|HIGH|MEDIUM|LOW>",
  "vulnerabilities": [
    {{
      "name": "Short name",
      "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
      "location": "Exact input point, function or line",
      "description": "One sentence: what is wrong.",
      "exploit_scenario": "One sentence: attacker action and impact.",
      "owasp": "OWASP A0X:2021 - Name",
      "fix": "One to two sentences: what to change exactly."
    }}
  ],
  "secure_coding_tips": [
    "Short tip 1",
    "Short tip 2",
    "Short tip 3"
  ]
}}
"""

    else:
        prompt = f"""
You are a cybersecurity expert. Analyze this system description for security vulnerabilities.

SYSTEM:
{input_text}

Rules:
- Be concise — one line per point
- Simple clear English
- Be specific to what was described

Respond ONLY in this exact JSON format:
{{
  "summary": "One sentence: what this system is and its biggest security concern.",
  "risk_score": <1-10>,
  "risk_level": "<CRITICAL|HIGH|MEDIUM|LOW>",
  "vulnerabilities": [
    {{
      "name": "Short name",
      "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
      "location": "Which feature or component",
      "description": "One sentence: what is wrong.",
      "exploit_scenario": "One sentence: attacker action and impact.",
      "owasp": "OWASP A0X:2021 - Name",
      "fix": "One to two sentences: what to change exactly."
    }}
  ],
  "secure_coding_tips": [
    "Short tip 1",
    "Short tip 2",
    "Short tip 3"
  ]
}}
"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()

        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        result = json.loads(text.strip())

        # Attach our own preprocessor findings to the result
        if input_type == "code":
            result['extracted_features'] = extracted

        return result

    except json.JSONDecodeError:
        return {"error": "AI response could not be parsed. Try again."}
    except Exception as e:
        return {"error": str(e)}
    
def analyze_files(files):
    from modules.code_analyzer import preprocess_multiple_files
    extracted = preprocess_multiple_files(files)

    prompt = f"""
You are a cybersecurity expert. Analyze these extracted security features from a multi-file project.

PROJECT OVERVIEW:
- Files analyzed: {extracted['files_analyzed']}
- Languages detected: {extracted['languages']}
- User input points: {extracted['input_points']}
- Database operations: {extracted['db_queries']}
- Authentication logic: {extracted['auth_logic']}
- File operations: {extracted['file_ops']}
- Hardcoded secrets: {extracted['secrets']}
- External calls: {extracted['external_calls']}
- Dependencies: {extracted['dependencies']}
- Preliminary risk: {extracted['preliminary_risk_score']}/10

Rules:
- Be concise — one line per point
- Simple clear English
- Reference specific files where possible
- Do not repeat extracted features verbatim

Respond ONLY in this exact JSON format:
{{
  "summary": "One sentence: what this project does and its biggest security problem.",
  "risk_score": <1-10>,
  "risk_level": "<CRITICAL|HIGH|MEDIUM|LOW>",
  "vulnerabilities": [
    {{
      "name": "Short name",
      "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
      "location": "Specific file or component",
      "description": "One sentence: what is wrong.",
      "exploit_scenario": "One sentence: attacker action and impact.",
      "owasp": "OWASP A0X:2021 - Name",
      "fix": "One to two sentences: what to change exactly."
    }}
  ],
  "secure_coding_tips": [
    "Short tip 1",
    "Short tip 2",
    "Short tip 3"
  ]
}}
"""

    try:
        response = model.generate_content(prompt)
        text = response.text.strip()

        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]

        result = json.loads(text.strip())
        result['extracted_features'] = extracted
        return result

    except json.JSONDecodeError:
        return {"error": "AI response could not be parsed. Try again."}
    except Exception as e:
        return {"error": str(e)}