from flask import Blueprint, request, jsonify, send_file
from modules.ai_engine import analyze_code, analyze_files
from modules.report_generator import generate_report
from datetime import datetime


ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/test')
def test():
    return {"message": "AI route working"}

@ai_bp.route('/analyze', methods=['POST'])
def analyze():
    data = request.get_json()
    input_text = data.get('input_text')
    input_type = data.get('input_type', 'code')

    if not input_text:
        return jsonify({'error': 'No input provided'}), 400

    result = analyze_code(input_text, input_type)
    return jsonify(result)

@ai_bp.route('/analyze-files', methods=['POST'])
def analyze_files_route():
    files = request.json.get('files', [])
    if not files:
        return jsonify({'error': 'No files provided'}), 400
    result = analyze_files(files)
    return jsonify(result)

@ai_bp.route('/generate-report', methods=['POST'])
def generate_report_route():
    data = request.get_json()
    report_type = data.get('report_type', 'code')

    if not data:
        return jsonify({'error': 'No data provided'}), 400

    buffer = generate_report(data, report_type)

    return send_file(
        buffer,
        mimetype='application/pdf',
        as_attachment=True,
        download_name=f'ShieldAI_Report_{datetime.now().strftime("%Y%m%d_%H%M")}.pdf'
    )