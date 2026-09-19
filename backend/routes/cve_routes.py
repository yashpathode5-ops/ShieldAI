from flask import Blueprint, request, jsonify
from modules.cve_lookup import lookup_cve

cve_bp = Blueprint('cve', __name__)

@cve_bp.route('/test')
def test():
    return {"message": "CVE route working"}

@cve_bp.route('/lookup', methods=['GET'])
def lookup():
    cve_id = request.args.get('id')

    if not cve_id:
        return jsonify({'error': 'No CVE ID provided'}), 400

    result = lookup_cve(cve_id)
    return jsonify(result)