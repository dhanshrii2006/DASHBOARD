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

cme_detection_bp = Blueprint('cme_detection', __name__)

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

# Load sample CME events data
def load_cme_events(range_param=None):
    cme_events_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                               'data', 'cme-events.json')
    
    cme_events = []
    
    try:
        if os.path.exists(cme_events_path):
            with open(cme_events_path, 'r') as f:
                cme_events = json.load(f)
                
        # If range is specified, filter the data
        if range_param:
            now = datetime.now(pytz.timezone('Asia/Kolkata'))
            if range_param == '24h':
                cutoff = now - timedelta(hours=24)
            elif range_param == '7d':
                cutoff = now - timedelta(days=7)
            elif range_param == '30d':
                cutoff = now - timedelta(days=30)
            else:
                # Default to 24h if unrecognized
                cutoff = now - timedelta(hours=24)
                
            # Convert cutoff to string for comparison (assuming timestamps are strings)
            cutoff_str = cutoff.strftime('%Y-%m-%dT%H:%M:%S%z')
            
            # Filter data based on timestamp
            cme_events = [item for item in cme_events if item.get('timestamp', '') >= cutoff_str]
                
    except Exception as e:
        print(f"Error loading CME events data: {e}")
    
    return cme_events

# Function to fetch CACTus catalog for validation
def get_cactus_catalog():
    cache_key = 'cactus_catalog'
    
    # Try to get from cache first
    cached_data = redis_client.get(cache_key)
    if cached_data:
        return json.loads(cached_data)
    
    # If not in cache, fetch from CACTus
    # Note: This is a mock implementation, as the actual CACTus API would need to be determined
    try:
        # This is a placeholder URL - replace with actual CACTus API in production
        response = requests.get('http://sidc.be/cactus/catalog.json', timeout=5)
        if response.status_code == 200:
            data = response.json()
            # Cache the result
            redis_client.setex(cache_key, CACHE_TTL, json.dumps(data))
            return data
    except Exception as e:
        print(f"Error fetching CACTus catalog: {e}")
    
    # Return empty list if failed
    return []

# Initialize the database
def init_db():
    conn = get_db_connection()
    try:
        with conn.cursor() as cursor:
            # Create CME catalog table if it doesn't exist
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS cme_catalog (
                    id SERIAL PRIMARY KEY,
                    cme_id VARCHAR(20) UNIQUE NOT NULL,
                    start_time_ist TIMESTAMP WITH TIME ZONE NOT NULL,
                    angular_width NUMERIC NOT NULL,
                    position_angle NUMERIC NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
                )
            ''')
            
            # Load sample data into database if it's empty
            cursor.execute('SELECT COUNT(*) FROM cme_catalog')
            count = cursor.fetchone()[0]
            
            if count == 0:
                cme_events = load_cme_events()
                for event in cme_events:
                    cursor.execute('''
                        INSERT INTO cme_catalog (cme_id, start_time_ist, angular_width, position_angle)
                        VALUES (%s, %s, %s, %s)
                        ON CONFLICT (cme_id) DO NOTHING
                    ''', (
                        event.get('id'),
                        event.get('timestamp'),
                        event.get('angularWidth', 0),
                        event.get('positionAngle', 0)
                    ))
    except Exception as e:
        print(f"Error initializing database: {e}")
    finally:
        conn.close()

# Initialize the database when the blueprint is registered
@cme_detection_bp.record
def on_register(state):
    init_db()

@cme_detection_bp.route('/', methods=['GET'])
@require_auth
def get_cme_detections():
    # Get query parameters
    range_param = request.args.get('range', '30d')  # Default to 30 days
    
    # Check cache first
    cache_key = f'cme_detections_{range_param}'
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
                # Default to 30 days if unrecognized
                cutoff = now - timedelta(days=30)
                
            cursor.execute('''
                SELECT id, cme_id, start_time_ist, angular_width, position_angle
                FROM cme_catalog
                WHERE start_time_ist >= %s
                ORDER BY start_time_ist DESC
            ''', (cutoff,))
            
            catalog_data = cursor.fetchall()
            
            # Format the data for JSON response
            formatted_catalog = []
            for item in catalog_data:
                formatted_catalog.append({
                    'id': item['id'],
                    'start_time_ist': item['start_time_ist'].strftime('%Y-%m-%dT%H:%M:%S%z'),
                    'angular_width': float(item['angular_width']),
                    'position_angle': float(item['position_angle'])
                })
            
            response = {
                'timestamp': now.strftime('%Y-%m-%dT%H:%M:%S%z'),
                'events': formatted_catalog
            }
            
            # Cache the response
            redis_client.setex(cache_key, CACHE_TTL, json.dumps(response))
            
            return jsonify(response)
    except Exception as e:
        print(f"Error fetching CME catalog: {e}")
        # If database fails, fall back to sample data
        cme_events = load_cme_events(range_param)
        
        response = {
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'events': cme_events
        }
        
        return jsonify(response)
    finally:
        conn.close()

@cme_detection_bp.route('/analyze', methods=['POST'])
@require_auth
def analyze_for_cme():
    # In a real app, this would run CME detection algorithms on uploaded data
    # For the sample, we'll just return a simulated detection
    
    # Check if we have any data in the request
    if not request.json or 'data' not in request.json:
        return jsonify({
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'error': 'No data provided for analysis'
        }), 400
    
    # Simulate processing time
    time.sleep(0.5)
    
    # Generate a mock CME detection result
    ist = pytz.timezone('Asia/Kolkata')
    detection_time = datetime.now(ist)
    
    result = {
        'timestamp': detection_time.strftime('%Y-%m-%dT%H:%M:%S%z'),
        'detection': {
            'id': f"CME{detection_time.strftime('%Y%m%d')}-{uuid.uuid4().hex[:4]}",
            'start_time_ist': detection_time.strftime('%Y-%m-%dT%H:%M:%S%z'),
            'angular_width': round(30 + (70 * random.random()), 1),  # Random width between 30-100 degrees
            'position_angle': round(360 * random.random(), 1),  # Random position angle 0-360 degrees
            'confidence': round(0.7 + (0.3 * random.random()), 2),  # Random confidence between 0.7-1.0
            'method': 'automated'
        }
    }
    
    # In a real app, we would store this detection in the database
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute('''
                INSERT INTO cme_catalog (cme_id, start_time_ist, angular_width, position_angle)
                VALUES (%s, %s, %s, %s)
                RETURNING id
            ''', (
                result['detection']['id'],
                result['detection']['start_time_ist'],
                result['detection']['angular_width'],
                result['detection']['position_angle']
            ))
            
            # Get the inserted ID
            new_id = cursor.fetchone()[0]
            result['detection']['db_id'] = new_id
    except Exception as e:
        print(f"Error storing CME detection: {e}")
    finally:
        conn.close()
    
    return jsonify(result)
