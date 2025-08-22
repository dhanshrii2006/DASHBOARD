from flask import Blueprint, jsonify, request
import json
import os
from datetime import datetime, timedelta
import pytz
import requests
from functools import wraps
import time
from app import redis_client, require_auth
import psycopg2
from psycopg2.extras import RealDictCursor

solar_data_bp = Blueprint('solar_data', __name__)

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

# Load sample data (in production, this would be from a database)
def load_sample_data(range_param=None):
    sample_aspex_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                                 'data', 'sample-aspex-data.json')
    sample_suit_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 
                                'data', 'sample-suit-data.json')
    
    aspex_data = []
    suit_data = []
    
    try:
        if os.path.exists(sample_aspex_path):
            with open(sample_aspex_path, 'r') as f:
                aspex_data = json.load(f)
        
        if os.path.exists(sample_suit_path):
            with open(sample_suit_path, 'r') as f:
                suit_data = json.load(f)
                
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
            aspex_data = [item for item in aspex_data if item.get('timestamp', '') >= cutoff_str]
            suit_data = [item for item in suit_data if item.get('timestamp', '') >= cutoff_str]
                
    except Exception as e:
        print(f"Error loading sample data: {e}")
    
    return aspex_data, suit_data

# Function to get Kp index from NOAA
def get_noaa_kp_index():
    cache_key = 'noaa_kp_index'
    
    # Try to get from cache first
    cached_data = redis_client.get(cache_key)
    if cached_data:
        return json.loads(cached_data)
    
    # If not in cache, fetch from NOAA
    try:
        response = requests.get('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json', timeout=5)
        if response.status_code == 200:
            data = response.json()
            # Cache the result
            redis_client.setex(cache_key, CACHE_TTL, json.dumps(data))
            return data
    except Exception as e:
        print(f"Error fetching NOAA Kp index: {e}")
    
    # Return empty list if failed
    return []

@solar_data_bp.route('/', methods=['GET'])
@require_auth
def get_solar_data():
    # Get query parameters
    range_param = request.args.get('range', '24h')  # Default to 24h
    
    # Check cache first
    cache_key = f'solar_data_{range_param}'
    cached_data = redis_client.get(cache_key)
    
    if cached_data:
        return jsonify(json.loads(cached_data))
    
    # Load sample data
    aspex_data, suit_data = load_sample_data(range_param)
    
    # Format data according to requirements
    formatted_aspex = []
    for item in aspex_data:
        formatted_aspex.append({
            'time_ist': item.get('timestamp'),
            'speed_kms': item.get('speed'),
            'flux': item.get('density', 0) * item.get('temperature', 0) / 1000  # Simple mock formula for flux
        })
    
    formatted_suit = {
        'image_url': suit_data[-1].get('imageUrl') if suit_data else '',
        'intensity': [{'time_ist': item.get('timestamp'), 'value': item.get('metadata', {}).get('intensity', 0)} 
                     for item in suit_data],
        'limb_event': any(item.get('metadata', {}).get('limbEvent', False) for item in suit_data)
    }
    
    response = {
        'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
        'aspex': formatted_aspex,
        'suit': formatted_suit
    }
    
    # Cache the response
    redis_client.setex(cache_key, CACHE_TTL, json.dumps(response))
    
    return jsonify(response)

@solar_data_bp.route('/aspex', methods=['GET'])
@require_auth
def get_aspex_data():
    # Get query parameters
    range_param = request.args.get('range', '24h')  # Default to 24h
    
    # Check cache first
    cache_key = f'aspex_data_{range_param}'
    cached_data = redis_client.get(cache_key)
    
    if cached_data:
        return jsonify(json.loads(cached_data))
    
    # Load sample data
    aspex_data, _ = load_sample_data(range_param)
    
    # Format data according to requirements
    formatted_aspex = []
    for item in aspex_data:
        formatted_aspex.append({
            'time_ist': item.get('timestamp'),
            'speed_kms': item.get('speed'),
            'flux': item.get('density', 0) * item.get('temperature', 0) / 1000  # Simple mock formula for flux
        })
    
    response = {
        'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
        'data': formatted_aspex
    }
    
    # Cache the response
    redis_client.setex(cache_key, CACHE_TTL, json.dumps(response))
    
    return jsonify(response)

@solar_data_bp.route('/suit', methods=['GET'])
@require_auth
def get_suit_data():
    # Get query parameters
    range_param = request.args.get('range', '24h')  # Default to 24h
    
    # Check cache first
    cache_key = f'suit_data_{range_param}'
    cached_data = redis_client.get(cache_key)
    
    if cached_data:
        return jsonify(json.loads(cached_data))
    
    # Load sample data
    _, suit_data = load_sample_data(range_param)
    
    # Format data according to requirements
    formatted_suit = {
        'image_url': suit_data[-1].get('imageUrl') if suit_data else '',
        'intensity': [{'time_ist': item.get('timestamp'), 'value': item.get('metadata', {}).get('intensity', 0)} 
                     for item in suit_data],
        'limb_event': any(item.get('metadata', {}).get('limbEvent', False) for item in suit_data)
    }
    
    response = {
        'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
        'data': formatted_suit
    }
    
    # Cache the response
    redis_client.setex(cache_key, CACHE_TTL, json.dumps(response))
    
    return jsonify(response)

@solar_data_bp.route('/suit/png', methods=['GET'])
@require_auth
def get_suit_png():
    # Get time parameter (e.g., ?time=YYYYMMDD_HHMM)
    time_param = request.args.get('time')
    
    if not time_param:
        return jsonify({
            'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
            'error': 'Missing time parameter'
        }), 400
    
    # In a real implementation, this would look up the actual image
    # For now, we'll return a mock URL
    
    response = {
        'timestamp': datetime.now(pytz.timezone('Asia/Kolkata')).strftime('%Y-%m-%dT%H:%M:%S%z'),
        'image_url': f'/data/suit/{time_param}.png'
    }
    
    return jsonify(response)
