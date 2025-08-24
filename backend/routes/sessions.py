from flask import Blueprint, request, jsonify, session
from datetime import datetime, timedelta
from werkzeug.security import check_password_hash
import sqlite3
import uuid
import os
import pytz

sessions_bp = Blueprint('sessions', __name__)
ph_tz = pytz.timezone('Asia/Manila')

# In-memory storage for active sessions and payments
active_sessions = {}
payment_data = {}

def get_db_connection():
    DB_FOLDER = "database"
    DB_PATH = os.path.join(DB_FOLDER, "sargo_capstone.db")
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_sessions_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Added additional duration_seconds column
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME,
        duration_minutes INTEGER,
        duration_seconds INTEGER,
        total_amount DECIMAL(10,2),
        payment_method TEXT,
        status TEXT DEFAULT 'active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    conn.commit()
    conn.close()

init_sessions_db()

@sessions_bp.route('/api/tables', methods=['GET'])
def get_tables():
    """Get all tables with their current status"""
    try:
        tables = []
        for i in range(1, 7):  # Tables 1-6
            table_data = {
                'id': i,
                'name': f'Table {i}',
                'session': '0:00:00',
                'status': 'Vacant'
            }
            
            # Check if table has active session
            if i in active_sessions:
                session_data = active_sessions[i]
                
                # Check if session is ended (waiting for payment)
                if session_data.get('status') == 'ended':
                    table_data['session'] = session_data.get('session_time', '0:00:00')
                    table_data['status'] = 'Done'  # This will show the READY indicator
                    # Add payment method info if confirmed
                    table_data['confirmed_payment_method'] = session_data.get('confirmed_payment_method')
                else:
                    # Session is still active
                    elapsed = datetime.now() - session_data['start_time']
                    hours, remainder = divmod(int(elapsed.total_seconds()), 3600)
                    minutes, seconds = divmod(remainder, 60)
                    table_data['session'] = f'{hours}:{minutes:02d}:{seconds:02d}'
                    table_data['status'] = 'In Session'
            
            tables.append(table_data)
        
        # Only log when there are active sessions (less spam)
        if active_sessions:
            print(f"DEBUG: Active sessions: {list(active_sessions.keys())}")
        return jsonify(tables)
    except Exception as e:
        print(f"ERROR in get_tables: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/start-session', methods=['POST'])
def start_session():
    """Start a new session for a table"""
    try:
        data = request.get_json()
        print(f"DEBUG: Start session request data: {data}")
        
        table_id = data.get('table_id')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
        
        # Convert to int if it's a string
        table_id = int(table_id)
        
        if table_id in active_sessions:
            return jsonify({'error': 'Session already active for this table'}), 400
        
        # Start new session
        start_time = datetime.now()
        active_sessions[table_id] = {
            'start_time': start_time,
            'table_id': table_id,
            'status': 'active'  # Add explicit status
        }
        
        print(f"DEBUG: Session started for table {table_id}. Active sessions: {list(active_sessions.keys())}")
        
        return jsonify({
            'message': 'Session started successfully',
            'table_id': table_id,
            'start_time': start_time.isoformat()
        })
    except Exception as e:
        print(f"ERROR in start_session: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/end-session', methods=['POST'])
def end_session():
    """End an active session for a table"""
    try:
        data = request.get_json()
        print(f"DEBUG: End session request data: {data}")
        
        table_id = data.get('table_id')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
        
        # Convert to int if it's a string
        table_id = int(table_id)
        
        print(f"DEBUG: Looking for table_id {table_id} in active_sessions: {list(active_sessions.keys())}")
        
        if table_id not in active_sessions:
            return jsonify({'error': 'No active session for this table'}), 400
        
        # Calculate session details
        session_data = active_sessions[table_id]
        end_time = datetime.now()
        start_time = session_data['start_time']
        
        # Calculate duration
        duration = end_time - start_time
        duration_seconds = int(duration.total_seconds())
        duration_minutes = duration_seconds // 60

        billing_duration_minutes = max(duration_minutes, 1)

        total_amount = calculate_price(billing_duration_minutes)
        
        # Format the actual session time string for display
        hours = duration_seconds // 3600
        minutes = (duration_seconds % 3600) // 60
        seconds = duration_seconds % 60
        session_time_string = f"{hours}:{minutes:02d}:{seconds:02d}"
        
        # Store session data for payment - IMPORTANT: Keep all the data
        active_sessions[table_id].update({
            'end_time': end_time,
            'duration_minutes': billing_duration_minutes,  # For billing
            'actual_duration_seconds': duration_seconds,    # For display
            'total_amount': total_amount,
            'status': 'ended',
            'session_time': session_time_string  # Store actual formatted time
        })
        
        print(f"DEBUG: Session ended for table {table_id}.")
        print(f"DEBUG: Start time: {start_time}")
        print(f"DEBUG: End time: {end_time}")
        print(f"DEBUG: Actual duration: {duration_seconds} seconds")
        print(f"DEBUG: Billing duration: {billing_duration_minutes} minutes")
        print(f"DEBUG: Total amount: {total_amount}")
        print(f"DEBUG: Session time string: {session_time_string}")
        print(f"DEBUG: Updated session data: {active_sessions[table_id]}")
        
        return jsonify({
            'message': 'Session ended successfully',
            'table_id': table_id,
            'duration_minutes': billing_duration_minutes,
            'total_amount': total_amount,
            'session_time': session_time_string
        })
        
    except Exception as e:
        print(f"ERROR in end_session: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

def calculate_price(duration_minutes):
    """Calculate price based on the corrected pricing logic"""
    # Base price: 150 pesos for the first 70 minutes (60:00 to 69:59)
    base_price = 150.0
    
    if duration_minutes < 70:  # 0 to 69 minutes and 59 seconds
        return base_price
    
    # After 70 minutes, charge 25 pesos for every 10-minute block
    # 70-79 minutes = +25 (175 total)
    # 80-89 minutes = +50 (200 total)
    # 90-99 minutes = +75 (225 total), etc.
    
    extra_minutes = duration_minutes - 70
    extra_periods = (extra_minutes // 10) + 1  # Number of complete 10-minute blocks
    extra_charge = extra_periods * 25.0
    
    return base_price + extra_charge

def format_duration(minutes):
    """Format duration in minutes to HH:MM:SS format"""
    hours = minutes // 60
    mins = minutes % 60
    return f"{hours}:{mins:02d}:00"

@sessions_bp.route('/api/create-payment', methods=['POST'])
def create_payment():
    """Create payment data for QR code generation"""
    try:
        data = request.get_json()
        table_id = data.get('table_id')
        payment_method = data.get('payment_method')
        
        if not table_id:
            return jsonify({'error': 'Table ID is required'}), 400
            
        table_id = int(table_id)
        
        if table_id not in active_sessions:
            return jsonify({'error': 'Invalid table or no active session'}), 400
        
        session_data = active_sessions[table_id]
        if session_data.get('status') != 'ended':
            return jsonify({'error': 'Session not ended yet'}), 400
        
        # Check if payment method is already confirmed (for GCash/Maya only)
        confirmed_method = session_data.get('confirmed_payment_method')
        if confirmed_method and confirmed_method != payment_method and confirmed_method in ['gcash', 'maya']:
            return jsonify({
                'error': f'Payment method already confirmed as {confirmed_method.upper()}. Cannot change payment method.'
            }), 400
        
        # IMPROVED: If the same method is already confirmed, create a real payment entry
        if confirmed_method == payment_method and payment_method in ['gcash', 'maya']:
            print(f"DEBUG: Payment method {payment_method} already confirmed for table {table_id}, creating confirmed payment entry")
            
            # Generate unique payment ID for the confirmed payment
            payment_id = str(uuid.uuid4())
            
            # Store payment data with confirmed status
            payment_data[payment_id] = {
                'id': payment_id,
                'table_id': table_id,
                'amount': session_data['total_amount'],
                'payment_method': payment_method,
                'status': 'confirmed',  # Already confirmed
                'created_at': datetime.now(),
                'confirmed_at': datetime.now(),  # Mark as confirmed
                'duration': session_data['duration_minutes'],
                'session_time': session_data.get('session_time', format_duration(session_data['duration_minutes']))
            }
            
            return jsonify({
                'payment_id': payment_id,
                'amount': session_data['total_amount'],
                'table_id': table_id,
                'already_confirmed': True  # Flag to indicate this is already confirmed
            })
        
        # Generate unique payment ID for new payments
        payment_id = str(uuid.uuid4())
        
        # Store payment data
        payment_data[payment_id] = {
            'id': payment_id,
            'table_id': table_id,
            'amount': session_data['total_amount'],
            'payment_method': payment_method,
            'status': 'pending',
            'created_at': datetime.now(),
            'duration': session_data['duration_minutes'],
            'session_time': session_data.get('session_time', format_duration(session_data['duration_minutes']))
        }
        
        print(f"DEBUG: Payment created - ID: {payment_id}, Amount: {session_data['total_amount']}, Duration: {session_data['duration_minutes']} mins")
        
        return jsonify({
            'payment_id': payment_id,
            'amount': session_data['total_amount'],
            'table_id': table_id
        })
    except Exception as e:
        print(f"ERROR in create_payment: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/payment/<payment_id>', methods=['GET'])
def get_payment(payment_id):
    """Get payment details for the mobile payment page"""
    if payment_id not in payment_data:
        return jsonify({'error': 'Payment not found'}), 404
    
    payment = payment_data[payment_id]
    return jsonify(payment)

@sessions_bp.route('/api/confirm-payment/<payment_id>', methods=['POST'])
def confirm_payment(payment_id):
    """Confirm payment from mobile device"""
    if payment_id not in payment_data:
        return jsonify({'error': 'Payment not found'}), 404
    
    data = request.get_json()
    action = data.get('action')  # 'confirm' or 'cancel'
    
    payment = payment_data[payment_id]
    payment['status'] = 'confirmed' if action == 'confirm' else 'cancelled'
    payment['confirmed_at'] = datetime.now()
    
    # When payment is confirmed via GCash or Maya, mark it in the session
    if action == 'confirm' and payment['payment_method'] in ['gcash', 'maya']:
        table_id = payment['table_id']
        if table_id in active_sessions:
            active_sessions[table_id]['confirmed_payment_method'] = payment['payment_method']
            print(f"DEBUG: Payment method {payment['payment_method']} confirmed for table {table_id}")
    
    return jsonify({
        'status': payment['status'],
        'message': f'Payment {payment["status"]} successfully'
    })

@sessions_bp.route('/api/verify-password', methods=['POST'])
def verify_password():
    """Verify operator password before finalizing payment"""
    data = request.get_json()
    password = data.get('password')
    
    if not password:
        return jsonify({'error': 'Password is required'}), 400
    
    # Get stored password hash from database
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT password_hash FROM accounts WHERE username = ?", ("sargocsp",))
    account = cursor.fetchone()
    conn.close()
    
    if not account or not check_password_hash(account['password_hash'], password):
        return jsonify({'error': 'Invalid password'}), 401
    
    return jsonify({'message': 'Password verified successfully'})

@sessions_bp.route('/api/finalize-payment', methods=['POST'])
def finalize_payment():
    """Finalize payment and save to database"""
    try:
        data = request.get_json()
        payment_id = data.get('payment_id')
        
        if payment_id not in payment_data:
            return jsonify({'error': 'Payment not found'}), 404
        
        payment = payment_data[payment_id]
        table_id = payment['table_id']

        # For cash payments, auto-confirm if still pending
        if payment['payment_method'] == 'cash' and payment['status'] == 'pending':
            payment['status'] = 'confirmed'
            payment['confirmed_at'] = datetime.now()
            print(f"DEBUG: Auto-confirmed cash payment {payment_id}")
        
        if payment['status'] != 'confirmed':
            return jsonify({'error': 'Payment not confirmed'}), 400
        
        # Save session to database
        conn = get_db_connection()
        cursor = conn.cursor()
        
        session_data = active_sessions[table_id]
        
        duration_seconds = session_data.get('actual_duration_seconds', session_data['duration_minutes'] * 60)
        
        # Get current time in Philippine timezone
        local_now = datetime.now(ph_tz)
        
        cursor.execute("""
            INSERT INTO sessions (table_id, start_time, end_time, duration_minutes, 
                                duration_seconds, total_amount, payment_method, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            table_id,
            session_data['start_time'],
            session_data['end_time'],
            session_data['duration_minutes'],
            duration_seconds,
            session_data['total_amount'],
            payment['payment_method'],
            'completed',
            local_now.strftime('%Y-%m-%d %H:%M:%S')  # Format as string for SQLite
        ))
        
        conn.commit()
        conn.close()
        
        print(f"DEBUG: Session saved to database for table {table_id}")
        
        # Clean up
        del active_sessions[table_id]
        del payment_data[payment_id]
        
        return jsonify({'message': 'Payment finalized successfully'})
    except Exception as e:
        print(f"ERROR in finalize_payment: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/session/<int:table_id>', methods=['GET'])
def get_session_details(table_id):
    """Get detailed session information for a specific table"""
    try:
        print(f"DEBUG: get_session_details called for table {table_id}")
        print(f"DEBUG: Current active_sessions: {active_sessions}")
        
        if table_id not in active_sessions:
            print(f"DEBUG: No session found for table {table_id}")
            return jsonify({'error': 'No active session for this table'}), 404
        
        session_data = active_sessions[table_id]
        print(f"DEBUG: Session data found: {session_data}")
        
        # Prepare response data
        response_data = {
            'table_id': table_id,
            'start_time': session_data['start_time'].isoformat(),
            'end_time': session_data.get('end_time').isoformat() if session_data.get('end_time') else None,
            'duration_minutes': session_data.get('duration_minutes', 0),
            'total_amount': session_data.get('total_amount', 0),
            'status': session_data.get('status', 'active'),
            'session_time': session_data.get('session_time', format_duration(session_data.get('duration_minutes', 0))),
            'confirmed_payment_method': session_data.get('confirmed_payment_method')  # Include confirmed method
        }
        
        print(f"DEBUG: Returning session details: {response_data}")
        return jsonify(response_data)
        
    except Exception as e:
        print(f"ERROR in get_session_details: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
    
@sessions_bp.route('/api/sessions/<int:table_id>', methods=['GET'])
def get_individual_sessions(table_id):
    """Get individual session records for a specific table"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT id,
                   table_id,
                   start_time,
                   end_time,
                   duration_minutes,
                   duration_seconds,
                   total_amount,
                   payment_method,
                   status,
                   created_at
            FROM sessions 
            WHERE table_id = ? AND status = 'completed'
            ORDER BY created_at DESC
        """, (table_id,))
        
        sessions = cursor.fetchall()
        conn.close()
        
        # Convert to list of dictionaries for JSON response
        sessions_list = []
        for session in sessions:
            sessions_list.append({
                'id': session['id'],
                'table_id': session['table_id'],
                'start_time': session['start_time'],
                'end_time': session['end_time'],
                'duration_minutes': session['duration_minutes'],
                'duration_seconds': session['duration_seconds'],
                'total_amount': float(session['total_amount']) if session['total_amount'] else 0,
                'payment_method': session['payment_method'],
                'status': session['status'],
                'created_at': session['created_at']
            })
        
        return jsonify({
            'sessions': sessions_list,
            'total_sessions': len(sessions_list),
            'total_amount': sum(session['total_amount'] for session in sessions_list)
        })
        
    except Exception as e:
        print(f"ERROR in get_individual_sessions: {e}")
        return jsonify({'error': str(e)}), 500

@sessions_bp.route('/api/sales/<int:table_id>', methods=['GET'])
def get_sales_data(table_id):
    """Get sales data for a specific table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Get daily records for the table
    cursor.execute("""
        SELECT DATE(created_at) as date, 
               COUNT(*) as sessions_count,
               SUM(total_amount) as total_sales,
               SUM(duration_minutes) as total_minutes
        FROM sessions 
        WHERE table_id = ? AND status = 'completed'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
        LIMIT 30
    """, (table_id,))
    
    daily_records = cursor.fetchall()
    
    # Get weekly records
    cursor.execute("""
        SELECT strftime('%Y-W%W', created_at) as week,
               MIN(DATE(created_at)) as week_start,
               MAX(DATE(created_at)) as week_end,
               SUM(total_amount) as total_sales
        FROM sessions 
        WHERE table_id = ? AND status = 'completed'
        GROUP BY strftime('%Y-W%W', created_at)
        ORDER BY week DESC
        LIMIT 10
    """, (table_id,))
    
    weekly_records = cursor.fetchall()
    
    # Get monthly records
    cursor.execute("""
        SELECT strftime('%Y-%m', created_at) as month,
               SUM(total_amount) as total_sales
        FROM sessions 
        WHERE table_id = ? AND status = 'completed'
        GROUP BY strftime('%Y-%m', created_at)
        ORDER BY month DESC
        LIMIT 12
    """, (table_id,))
    
    monthly_records = cursor.fetchall()
    
    conn.close()
    
    return jsonify({
        'daily': [dict(row) for row in daily_records],
        'weekly': [dict(row) for row in weekly_records],
        'monthly': [dict(row) for row in monthly_records]
    })