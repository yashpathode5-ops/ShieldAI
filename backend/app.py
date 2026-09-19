from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Import and register routes
from routes.scanner_routes import scanner_bp
from routes.ai_routes import ai_bp
from routes.cve_routes import cve_bp

app.register_blueprint(scanner_bp, url_prefix='/api/scanner')
app.register_blueprint(ai_bp, url_prefix='/api/ai')
app.register_blueprint(cve_bp, url_prefix='/api/cve')

# Test route to confirm server is running
@app.route('/')
def index():
    return {"message": "ShieldAI backend is running!"}

print(app.url_map)

if __name__ == '__main__':
    app.run(debug=True, port=5000)