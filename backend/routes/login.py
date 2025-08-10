from flask import Blueprint, request, jsonify, session
import sqlite3
from werkzeug.security import check_password_hash, generate_password_hash
from functools import wraps

login_bp = Blueprint('login', __name__)
DB_PATH = "database/sargo_capstone.db"

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

@login_bp.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        password = data.get('password', '')

        if not username or not password:
            return jsonify({'error': 'Username and password are required'}), 400

        conn = get_db_connection()
        user = conn.execute(
            'SELECT id, username, password_hash, role FROM accounts WHERE username = ?',
            (username,)
        ).fetchone()
        conn.close()

        if user and check_password_hash(user['password_hash'], password):
            session['user_id'] = user['id']
            session['username'] = user['username']
            session['role'] = user['role']

            return jsonify({
                'success': True,
                'message': 'Login successful',
                'user': {
                    'id': user['id'],
                    'username': user['username'],
                    'role': user['role']
                }
            }), 200
        else:
            return jsonify({'error': 'Invalid username or password'}), 401
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@login_bp.route('/api/logout', methods=['POST'])
@login_required
def logout():
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully'}), 200

@login_bp.route('/api/check-auth', methods=['GET'])
def check_auth():
    if 'user_id' in session:
        return jsonify({
            'authenticated': True,
            'user': {
                'id': session['user_id'],
                'username': session['username'],
                'role': session['role']
            }
        }), 200
    else:
        return jsonify({'authenticated': False}), 200

@login_bp.route('/api/protected', methods=['GET'])
@login_required
def protected():
    return jsonify({
        'message': f'Hello {session["username"]}!',
        'role': session['role']
    }), 200

@login_bp.route('/api/get-security-question', methods=['POST'])
def get_security_question():
    """Get security question for password reset"""
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        
        if not username:
            return jsonify({'error': 'Username is required'}), 400
        
        conn = get_db_connection()
        user = conn.execute(
            'SELECT security_question FROM accounts WHERE username = ?',
            (username,)
        ).fetchone()
        conn.close()
        
        if user:
            if user['security_question']:
                return jsonify({
                    'success': True,
                    'security_question': user['security_question']
                }), 200
            else:
                return jsonify({'error': 'No security question set for this account'}), 400
        else:
            return jsonify({'error': 'Username not found'}), 404
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@login_bp.route('/api/verify-security-answer', methods=['POST'])
def verify_security_answer():
    """Verify security answer for password reset"""
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        security_answer = data.get('security_answer', '')
        
        if not username or not security_answer:
            return jsonify({'error': 'Username and security answer are required'}), 400
        
        conn = get_db_connection()
        user = conn.execute(
            'SELECT security_answer_hash FROM accounts WHERE username = ?',
            (username,)
        ).fetchone()
        conn.close()
        
        if user and user['security_answer_hash']:
            if check_password_hash(user['security_answer_hash'], security_answer):
                return jsonify({'success': True}), 200
            else:
                return jsonify({'error': 'Incorrect security answer'}), 401
        else:
            return jsonify({'error': 'User not found or no security answer set'}), 404
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@login_bp.route('/api/reset-password', methods=['POST'])
def reset_password():
    """Reset user password"""
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        new_password = data.get('new_password', '')
        is_admin_reset = data.get('is_admin_reset', False)
        
        if not username or not new_password:
            return jsonify({'error': 'Username and new password are required'}), 400
            
        if len(new_password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters long'}), 400
        
        # If it's an admin reset, verify admin session
        if is_admin_reset:
            if 'user_id' not in session or session.get('role') != 'admin':
                return jsonify({'error': 'Admin authentication required'}), 401
        
        # Hash the new password
        new_password_hash = generate_password_hash(new_password)
        
        conn = get_db_connection()
        # Update the password
        cursor = conn.execute(
            'UPDATE accounts SET password_hash = ? WHERE username = ?',
            (new_password_hash, username)
        )
        
        if cursor.rowcount > 0:
            conn.commit()
            conn.close()
            return jsonify({'success': True, 'message': 'Password reset successfully'}), 200
        else:
            conn.close()
            return jsonify({'error': 'User not found'}), 404
            
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500