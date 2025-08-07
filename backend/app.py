#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Study Tool Backend API
Provides SQLite-based shared storage for study tracking application
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import json
import os
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Database configuration
DB_PATH = 'study_tool.db'

def init_database():
    """Initialize SQLite database with required tables"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Shared resources table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS shared_resources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Study messages table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS study_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            author TEXT DEFAULT 'Anonymous'
        )
    ''')
    
    # Study records table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS study_records (
            id TEXT PRIMARY KEY,
            subject TEXT NOT NULL,
            duration TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            summary TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Application settings table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS app_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    logger.info("Database initialized successfully")

# API Routes

@app.route('/api/shared-resources', methods=['GET'])
def get_shared_resources():
    """Get the latest shared resources content"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT content FROM shared_resources ORDER BY updated_at DESC LIMIT 1')
        result = cursor.fetchone()
        
        conn.close()
        
        if result:
            return jsonify({'content': result[0], 'success': True})
        else:
            return jsonify({'content': '', 'success': True})
            
    except Exception as e:
        logger.error(f"Error getting shared resources: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/shared-resources', methods=['POST'])
def save_shared_resources():
    """Save shared resources content"""
    try:
        data = request.get_json()
        content = data.get('content', '')
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Insert new content (keeping history)
        cursor.execute('INSERT INTO shared_resources (content) VALUES (?)', (content,))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Shared resources saved successfully'})
        
    except Exception as e:
        logger.error(f"Error saving shared resources: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/messages', methods=['GET'])
def get_messages():
    """Get all study messages"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT message, timestamp, author FROM study_messages ORDER BY timestamp ASC')
        results = cursor.fetchall()
        
        conn.close()
        
        messages = []
        for row in results:
            messages.append({
                'message': row[0],
                'timestamp': row[1],
                'author': row[2]
            })
        
        return jsonify({'messages': messages, 'success': True})
        
    except Exception as e:
        logger.error(f"Error getting messages: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/messages', methods=['POST'])
def add_message():
    """Add a new study message"""
    try:
        data = request.get_json()
        message = data.get('message', '')
        author = data.get('author', 'Anonymous')
        
        if not message.strip():
            return jsonify({'error': 'Message cannot be empty', 'success': False}), 400
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('INSERT INTO study_messages (message, author) VALUES (?, ?)', 
                      (message, author))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Message added successfully'})
        
    except Exception as e:
        logger.error(f"Error adding message: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/study-records', methods=['GET'])
def get_study_records():
    """Get all study records"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT id, subject, duration, date, time, summary FROM study_records ORDER BY date DESC, time DESC')
        results = cursor.fetchall()
        
        conn.close()
        
        records = []
        for row in results:
            records.append({
                'id': row[0],
                'subject': row[1],
                'duration': row[2],
                'date': row[3],
                'time': row[4],
                'summary': row[5]
            })
        
        return jsonify({'records': records, 'success': True})
        
    except Exception as e:
        logger.error(f"Error getting study records: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/study-records', methods=['POST'])
def save_study_record():
    """Save a study record"""
    try:
        data = request.get_json()
        record = {
            'id': data.get('id'),
            'subject': data.get('subject'),
            'duration': data.get('duration'),
            'date': data.get('date'),
            'time': data.get('time'),
            'summary': data.get('summary', '')
        }
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Use INSERT OR REPLACE to handle both new and updated records
        cursor.execute('''
            INSERT OR REPLACE INTO study_records (id, subject, duration, date, time, summary)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (record['id'], record['subject'], record['duration'], 
              record['date'], record['time'], record['summary']))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Study record saved successfully'})
        
    except Exception as e:
        logger.error(f"Error saving study record: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/study-records/<record_id>', methods=['DELETE'])
def delete_study_record(record_id):
    """Delete a study record"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('DELETE FROM study_records WHERE id = ?', (record_id,))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Study record deleted successfully'})
        
    except Exception as e:
        logger.error(f"Error deleting study record: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/settings/<key>', methods=['GET'])
def get_setting(key):
    """Get an application setting"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT value FROM app_settings WHERE key = ?', (key,))
        result = cursor.fetchone()
        
        conn.close()
        
        if result:
            return jsonify({'value': result[0], 'success': True})
        else:
            return jsonify({'value': None, 'success': True})
            
    except Exception as e:
        logger.error(f"Error getting setting: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/settings/<key>', methods=['POST'])
def set_setting(key):
    """Set an application setting"""
    try:
        data = request.get_json()
        value = data.get('value', '')
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', 
                      (key, value))
        
        conn.commit()
        conn.close()
        
        return jsonify({'success': True, 'message': 'Setting saved successfully'})
        
    except Exception as e:
        logger.error(f"Error setting value: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

if __name__ == '__main__':
    # Initialize database on startup
    init_database()
    
    # Run the application
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    
    logger.info(f"Starting Study Tool Backend on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
