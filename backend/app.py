import os
from flask import Flask, jsonify, request, abort
from flask_cors import CORS
from datetime import datetime
import pytz
import redis
from functools import wraps

app = Flask(__name__)
CORS(app)

# Initialize Redis connection
redis_client = redis.Redis(
    host=os.getenv('REDIS_HOST', 'localhost'),
    port=int(os.getenv('REDIS_PORT', 6379)),
    db=0,
    decode_responses=True
)

# Authentication middleware
def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Check for API key
        api_key = request.headers.get('X-API-Key')
        if api_key != 'isro-key-123':
            return jsonify({'error': 'Invalid API key'}), 401
        
        # Check for SSO token
        # In a real implementation, this would validate with an OAuth2 provider
        # For now, we'll just check if it exists
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid authentication token'}), 401
        
        # In a real implementation, validate the token with SSO provider
        # token = auth_header.split(' ')[1]
        # is_valid = validate_with_sso(token)
        # if not is_valid:
        #     return jsonify({'error': 'Invalid or expired token'}), 401
        
        return f(*args, **kwargs)
    return decorated_function

# Configure for HTTPS in production
if not app.debug:
    # In production, this would use proper HTTPS configuration
    pass

# Load routes
from routes.solar_data import solar_data_bp
from routes.cme_detection import cme_detection_bp
from routes.alerts import alerts_bp

app.register_blueprint(solar_data_bp, url_prefix='/api/solar-data')
app.register_blueprint(cme_detection_bp, url_prefix='/api/cme-detection')
app.register_blueprint(alerts_bp, url_prefix='/api/alerts')

@app.route('/api/health', methods=['GET'])
def health_check():
    # IST timezone for timestamps
    ist = pytz.timezone('Asia/Kolkata')
    current_time = datetime.now(ist).strftime('%Y-%m-%dT%H:%M:%S%z')
    
    # Check Redis connection
    redis_status = 'connected'
    try:
        redis_client.ping()
    except:
        redis_status = 'disconnected'
    
    return jsonify({
        'status': 'healthy',
        'timestamp': current_time,
        'version': '1.0.0',
        'services': {
            'redis': redis_status
        }
    })

if __name__ == '__main__':
    # In production, app would be served with a proper WSGI server
    # with HTTPS configured
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)), debug=False)
