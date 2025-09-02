import sqlite3
import os
from datetime import datetime
import pytz
from db_helpers import get_db_connection  # Reuse existing connection function

ph_tz = pytz.timezone('Asia/Manila')

def init_sessions_db():
    """Initialize sessions database tables"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create sessions table with exported column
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
        exported BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Add exported column to existing tables if it doesn't exist
    cursor.execute("PRAGMA table_info(sessions)")
    columns = [column[1] for column in cursor.fetchall()]
    if 'exported' not in columns:
        cursor.execute("ALTER TABLE sessions ADD COLUMN exported BOOLEAN DEFAULT 0")
    
    conn.commit()
    conn.close()

def save_session_to_db(session_data, payment_data):
    """Save completed session to database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Get current time in Philippine timezone
    local_now = datetime.now(ph_tz)
    
    cursor.execute("""
        INSERT INTO sessions (table_id, start_time, end_time, duration_minutes, 
                            duration_seconds, total_amount, payment_method, status, 
                            exported, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        session_data['table_id'],
        session_data['start_time'],
        session_data['end_time'],
        session_data['duration_minutes'],
        session_data.get('actual_duration_seconds', session_data['duration_minutes'] * 60),
        session_data['total_amount'],
        payment_data['payment_method'],
        'completed',
        0,  # Not exported yet
        local_now.strftime('%Y-%m-%d %H:%M:%S')  # Format as string for SQLite
    ))
    
    conn.commit()
    conn.close()
    
    print(f"DEBUG: Session saved to database for table {session_data['table_id']}")

def get_sessions_by_table(table_id, exported_only=False):
    """Get sessions for a specific table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT id, table_id, start_time, end_time, duration_minutes, duration_seconds,
               total_amount, payment_method, status, exported, created_at
        FROM sessions 
        WHERE table_id = ? AND status = 'completed'
    """
    params = [table_id]
    
    if not exported_only:
        query += " AND exported = 0"
    
    query += " ORDER BY created_at DESC"
    
    cursor.execute(query, params)
    sessions = cursor.fetchall()
    conn.close()
    
    return sessions

def get_sessions_by_date(table_id, target_date, exported_only=False):
    """Get sessions for a specific table and date"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT * FROM sessions 
        WHERE table_id = ? AND DATE(created_at) = ? 
        AND status = 'completed'
    """
    params = [table_id, target_date]
    
    if not exported_only:
        query += " AND exported = 0"
    
    query += " ORDER BY created_at ASC"
    
    cursor.execute(query, params)
    sessions = cursor.fetchall()
    conn.close()
    
    return sessions

def mark_sessions_as_exported(session_ids):
    """Mark multiple sessions as exported"""
    if not session_ids:
        return 0
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    placeholders = ','.join(['?' for _ in session_ids])
    cursor.execute(f"""
        UPDATE sessions SET exported = 1 
        WHERE id IN ({placeholders})
    """, session_ids)
    
    updated_count = cursor.rowcount
    conn.commit()
    conn.close()
    
    return updated_count

def get_unsaved_records(table_id, exclude_date=None):
    """Get unsaved records for a table, optionally excluding a specific date"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT DATE(created_at) as record_date, 
               COUNT(*) as session_count,
               SUM(total_amount) as total_amount
        FROM sessions 
        WHERE table_id = ? AND status = 'completed' AND exported = 0
    """
    params = [table_id]
    
    if exclude_date:
        query += " AND DATE(created_at) != ?"
        params.append(exclude_date)
    
    query += """
        GROUP BY DATE(created_at)
        ORDER BY record_date DESC
    """
    
    cursor.execute(query, params)
    unsaved_days = cursor.fetchall()
    conn.close()
    
    return unsaved_days

def get_sales_analytics(table_id):
    """Get sales analytics data for a table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Daily records - only non-exported for consistency with daily view
    cursor.execute("""
        SELECT DATE(created_at) as date, 
               COUNT(*) as sessions_count,
               SUM(total_amount) as total_sales,
               SUM(duration_minutes) as total_minutes
        FROM sessions 
        WHERE table_id = ? AND status = 'completed' AND exported = 0
        GROUP BY DATE(created_at)
        ORDER BY date DESC
        LIMIT 30
    """, (table_id,))
    daily_records = cursor.fetchall()
    
    # Weekly records - include ALL records for historical reporting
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
    
    # Monthly records - include ALL records for historical reporting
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
    
    return {
        'daily': [dict(row) for row in daily_records],
        'weekly': [dict(row) for row in weekly_records],
        'monthly': [dict(row) for row in monthly_records]
    }

def cleanup_old_exported_sessions(table_id, days_old=30):
    """Delete exported sessions older than specified days"""
    from datetime import timedelta
    
    cutoff_date = (datetime.now() - timedelta(days=days_old)).date()
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        DELETE FROM sessions 
        WHERE table_id = ? AND DATE(created_at) <= ? 
        AND status = 'completed' AND exported = 1
    """, (table_id, cutoff_date.strftime('%Y-%m-%d')))
    
    deleted_count = cursor.rowcount
    conn.commit()
    conn.close()
    
    return deleted_count, cutoff_date

def verify_operator_password(password):
    """Verify operator password against database"""
    from werkzeug.security import check_password_hash
    from dotenv import load_dotenv
    import os
    
    load_dotenv()
    USER_USERNAME = os.environ["USER_USERNAME"]
    
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT password_hash FROM accounts WHERE username = ?", (USER_USERNAME,))
    account = cursor.fetchone()
    conn.close()
    
    if not account or not check_password_hash(account['password_hash'], password):
        return False
    
    return True

def get_sessions_by_table(table_id, exported_only=False):
    """Get sessions for a specific table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT id, table_id, start_time, end_time, duration_minutes, duration_seconds,
               total_amount, payment_method, status, exported, created_at
        FROM sessions 
        WHERE table_id = ? AND status = 'completed'
    """
    params = [table_id]
    
    if not exported_only:
        query += " AND exported = 0"
    
    query += " ORDER BY created_at DESC"
    
    cursor.execute(query, params)
    sessions = cursor.fetchall()
    conn.close()
    
    return sessions

def get_sessions_by_date(table_id, target_date, exported_only=False):
    """Get sessions for a specific table and date"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT * FROM sessions 
        WHERE table_id = ? AND DATE(created_at) = ? 
        AND status = 'completed'
    """
    params = [table_id, target_date]
    
    if not exported_only:
        query += " AND exported = 0"
    
    query += " ORDER BY created_at ASC"
    
    cursor.execute(query, params)
    sessions = cursor.fetchall()
    conn.close()
    
    return sessions

def mark_sessions_as_exported(session_ids):
    """Mark multiple sessions as exported"""
    if not session_ids:
        return 0
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    placeholders = ','.join(['?' for _ in session_ids])
    cursor.execute(f"""
        UPDATE sessions SET exported = 1 
        WHERE id IN ({placeholders})
    """, session_ids)
    
    updated_count = cursor.rowcount
    conn.commit()
    conn.close()
    
    return updated_count

def get_unsaved_records(table_id, exclude_date=None):
    """Get unsaved records for a table, optionally excluding a specific date"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT DATE(created_at) as record_date, 
               COUNT(*) as session_count,
               SUM(total_amount) as total_amount
        FROM sessions 
        WHERE table_id = ? AND status = 'completed' AND exported = 0
    """
    params = [table_id]
    
    if exclude_date:
        query += " AND DATE(created_at) != ?"
        params.append(exclude_date)
    
    query += """
        GROUP BY DATE(created_at)
        ORDER BY record_date DESC
    """
    
    cursor.execute(query, params)
    unsaved_days = cursor.fetchall()
    conn.close()
    
    return unsaved_days