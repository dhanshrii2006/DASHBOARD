from flask import Blueprint, jsonify, request
import json
import os
from datetime import datetime, timedelta
import pytz
import requests
from functools import wraps
import time
import uuid
import random
from app import redis_client, require_auth
import psycopg2
from psycopg2.extras import RealDictCursor

alerts_bp = Blueprint('alerts', __name__)

# Redis cache TTL (1 hour)
CACHE_TTL = 3600

# Database connection function
def get_db_connection():
    conn = psycopg2.connect(
        host=os.getenv('POSTGRES_HOST', 'localhost'),
        database=os.getenv('POSTGRES_DB', 'aditya_cme'),
        user=os.getenv('POSTGRES_USER', 'postgres'),
        password=os.getenv('POSTGRES_PASSWORD', 'postgres')
    )
    conn.autocommit = True
    return conn

# Load CME events to generate forecasts
def load_cme_events():
    cme_events_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                               'data', 'cme-events.json')
    
    cme_events = []
    
    try:
        if os.path.exists(cme_events_path):
            with open(cme_events_path, 'r') as f:
                cme_events = json.load(f)
    except Exception as e:
        print(f"Error loading CME events data: {e}")
    
    return cme_events

# Function to get Kp index from NOAA and map to G-scale
def get_g_scale_forecast():
    cache_key = 'g_scale_forecast'
    
    # Try to get from cache first
    cached_data = redis_client.get(cache_key)
    if cached_data:
        return json.loads(cached_data)
    
    # If not in cache, generate forecast based on NOAA data
    try:
        # Get Kp index from NOAA
        response = requests.get('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', timeout=5)
        if response.status_code == 200:
            kp_data = response.json()
            
            # Map Kp to G-scale
            # G1: Kp=5, G2: Kp=6, G3: Kp=7, G4: Kp=8, G5: Kp=9
            g_scale_mapping = {
                0: 'G0',
                1: 'G0',
                2: 'G0',
                3: 'G0',
                4: 'G0',
                5: 'G1',
                6: 'G2',
                7: 'G3',
                8: 'G4',
                9: 'G5'
            }
            
            # Get the most recent Kp value
            if kp_data:
                latest_kp = kp_data[-1].get('kp_index', 0)
                g_scale = g_scale_mapping.get(int(latest_kp), 'G0')
            else:
                g_scale = 'G0'
            
            # Generate forecast data
            cme_events = load_cme_events()
            forecasts = []
            
            for event in cme_events:
                # Calculate travel time based on speed
                # This is a simplified model - in reality, it would be much more complex
                speed = event.get('speed', 500)  # km/s
                if speed <= 0:
                    speed = 500  # Default speed if not provided
                
                # Distance from Sun to Earth in km
                sun_earth_distance = 149.6e6
                
                # Travel time in hours
                travel_time = sun_earth_distance / (speed * 3600)
                
                # Calculate Earth impact probability based on angular width and position
                angular_width = event.get('angularWidth', 30)
                position_angle = event.get('positionAngle', 0)
                
                # Simple model: if position angle is close to Earth (0 degrees) and width is large,
                # probability is higher
                earth_pos = 0  # Earth is at 0 degrees from Sun's perspective
                angle_diff = min(abs(position_angle - earth_pos), 360 - abs(position_angle - earth_pos))
                if angle_diff <= angular_width / 2:
                    probability = 0.8 + 0.2 * random.random()  # High probability
                else:
                    # Decreases with distance from Earth direction
                    probability = max(0, 0.5 - angle_diff / 180) + 0.1 * random.random()
                
                forecasts.append({
                    'travel_time_hours': round(travel_time, 1),
                    'earth_impact_prob': round(probability, 2),
                    'g_scale': g_scale
                })
            
            result = {
                'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
                'forecasts': forecasts
            }
            
            # Cache the result
            redis_client.setex(cache_key, CACHE_TTL, json.dumps(result))
            
            return result
    except Exception as e:
        print(f"Error generating G-scale forecast: {e}")
    
    # Return default forecast if failed
    return {
        'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
        'forecasts': [
            {
                'travel_time_hours': 48.0,
                'earth_impact_prob': 0.1,
                'g_scale': 'G0'
            }
        ]
    }

# Initialize the database
def init_db():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # Create alerts table if it doesn't exist
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS alerts (
                    id SERIAL PRIMARY KEY,
                    alert_id VARCHAR(20) UNIQUE NOT NULL,
                    title VARCHAR(100) NOT NULL,
                    description TEXT NOT NULL,
                    severity VARCHAR(20) NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                )
            ''')
    except Exception as e:
        print(f"Error initializing database: {e}")
    finally:
        conn.close()

# Initialize the database when the blueprint is registered
@alerts_bp.record
def on_register(state):
    init_db()

@alerts_bp.route('/', methods=['GET'])
@require_auth
def get_alerts():
    # Get query parameters
    range_param = request.args.get('range', '7d')  # Default to 7 days
    severity = request.args.get('severity')  # 'low', 'medium', 'high'
    
    # Check cache first
    cache_key = f'alerts_{range_param}_{severity or "all"}'
    cached_data = redis_client.get(cache_key)
    
    if cached_data:
        return jsonify(json.loads(cached_data))
    
    # Get data from database
    try:
        conn = get_db_connection()
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            # Determine the date range
            now = datetime.now(pytz.timezone('Asia/Kolkata'))
            if range_param == '24h':
                cutoff = now - timedelta(hours=24)
            elif range_param == '7d':
                cutoff = now - timedelta(days=7)
            elif range_param == '30d':
                cutoff = now - timedelta(days=30)
            else:
                # Default to 7 days if unrecognized
                cutoff = now - timedelta(days=7)
            
            # Build the query
            query = '''
                SELECT id, alert_id, title, description, severity, created_at
                FROM alerts
                WHERE created_at >= %s
            '''
            params = [cutoff]
            
            if severity:
                query += ' AND severity = %s'
                params.append(severity)
                
            query += ' ORDER BY created_at DESC'
            
            cursor.execute(query, params)
            
            alerts_data = cursor.fetchall()
            
            # Format the data for JSON response
            formatted_alerts = []
            for item in alerts_data:
                formatted_alerts.append({
                    'id': item['id'],
                    'alert_id': item['alert_id'],
                    'title': item['title'],
                    'description': item['description'],
                    'severity': item['severity'],
                    'created_at': item['created_at'].strftime('%Y-%m-%dT%H:%M:%S%z')
                })
            
            response = {
                'timestamp': now.strftime('%Y-%m-%dT%H:%M:%S%z'),
                'alerts': formatted_alerts
            }
            
            # Cache the response
            redis_client.setex(cache_key, CACHE_TTL, json.dumps(response))
            
            return jsonify(response)
    except Exception as e:
        print(f"Error fetching alerts: {e}")
        # If database fails, return empty list
        response = {
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'alerts': []
        }
        
        return jsonify(response)
    finally:
        conn.close()

@alerts_bp.route('/forecast', methods=['GET'])
@require_auth
def get_forecast():
    # Get G-scale forecast
    forecast_data = get_g_scale_forecast()
    return jsonify(forecast_data)

@alerts_bp.route('/', methods=['POST'])
@require_auth
def create_alert():
    # In a real app, this would create a new alert in the database
    # and potentially trigger notifications
    
    if not request.json:
        return jsonify({
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'error': 'No alert data provided'
        }), 400
    
    # Required fields
    required_fields = ['title', 'description', 'severity']
    for field in required_fields:
        if field not in request.json:
            return jsonify({
                'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
                'error': f'Missing required field: {field}'
            }), 400
    
    # Validate severity
    valid_severities = ['low', 'medium', 'high']
    if request.json['severity'] not in valid_severities:
        return jsonify({
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'error': f'Invalid severity. Must be one of: {", ".join(valid_severities)}'
        }), 400
    
    # Generate a unique alert ID
    ist = pytz.timezone('Asia/Kolkata')
    alert_time = datetime.now(ist)
    alert_id = f"ALERT{alert_time.strftime('%Y%m%d')}-{uuid.uuid4().hex[:4]}"
    
    # Insert into database
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute('''
                INSERT INTO alerts (alert_id, title, description, severity)
                VALUES (%s, %s, %s, %s)
                RETURNING id
            ''', (
                alert_id,
                request.json['title'],
                request.json['description'],
                request.json['severity']
            ))
            
            # Get the inserted ID
            new_id = cursor.fetchone()[0]
            
            # Clear the alerts cache
            for key in redis_client.keys('alerts_*'):
                redis_client.delete(key)
            
            return jsonify({
                'timestamp': alert_time.strftime('%Y-%m-%dT%H:%M:%S%z'),
                'id': new_id,
                'alert_id': alert_id,
                'message': 'Alert created successfully'
            })
    except Exception as e:
        print(f"Error creating alert: {e}")
        return jsonify({
            'timestamp': alert_time.strftime('%Y-%m-%dT%H:%M:%S%z'),
            'error': 'Failed to create alert'
        }), 500
    finally:
        conn.close()
