#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Study Tool Backend Startup Script
Simple script to start the backend server with proper configuration
"""

import os
import sys
import subprocess

def install_requirements():
    """Install required packages"""
    try:
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt'])
        print("✅ Requirements installed successfully")
    except subprocess.CalledProcessError as e:
        print(f"❌ Error installing requirements: {e}")
        return False
    return True

def start_server():
    """Start the Flask server"""
    try:
        print("🚀 Starting Study Tool Backend Server...")
        print("📍 Server will be available at: http://localhost:5000")
        print("🔗 API endpoints:")
        print("   - GET/POST /api/shared-resources")
        print("   - GET/POST /api/messages") 
        print("   - GET/POST /api/study-records")
        print("   - GET/POST /api/settings/<key>")
        print("   - GET /api/health")
        print("\n💡 Press Ctrl+C to stop the server\n")
        
        # Import and run the app
        from app import app, init_database
        
        # Initialize database
        init_database()
        
        # Start server
        app.run(host='0.0.0.0', port=5000, debug=False)
        
    except KeyboardInterrupt:
        print("\n👋 Server stopped by user")
    except Exception as e:
        print(f"❌ Error starting server: {e}")

if __name__ == '__main__':
    print("🔧 Study Tool Backend Setup")
    print("=" * 40)
    
    # Change to backend directory
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(backend_dir)
    
    # Install requirements
    if install_requirements():
        # Start server
        start_server()
    else:
        print("❌ Failed to install requirements. Please check your Python environment.")
        sys.exit(1)
