from flask import Blueprint, request, jsonify
from modules.url_scanner import scan_url

scanner_bp = Blueprint('scanner', __name__)

@scanner_bp.route('/test')
def test():
    return {"message": "Scanner route working"}

@scanner_bp.route('/scan', methods=['POST'])
def scan():
    data = request.get_json()
    url = data.get('url')

    if not url:
        return jsonify({'error': 'No URL provided'}), 400

    results = scan_url(url)
    return jsonify(results) 