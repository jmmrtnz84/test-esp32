import sqlite3
import os
import json
from datetime import datetime, timedelta
import pytz
from db_helpers import get_db_connection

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
    
    # Create table for active sessions persistence
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS active_sessions (
        table_id INTEGER PRIMARY KEY,
        start_time DATETIME NOT NULL,
        status TEXT DEFAULT 'active',
        end_time DATETIME,
        duration_minutes INTEGER,
        actual_duration_seconds INTEGER,
        total_amount DECIMAL(10,2),
        session_time TEXT,
        confirmed_payment_method TEXT,
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Create table for pending payments persistence
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS pending_payments (
        payment_id TEXT PRIMARY KEY,
        table_id INTEGER NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        payment_method TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        duration INTEGER,
        session_time TEXT,
        created_at DATETIME NOT NULL,
        confirmed_at DATETIME,
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Create summary tables for daily, weekly, monthly aggregates
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS daily_summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL,
        summary_date DATE NOT NULL,
        sessions_count INTEGER NOT NULL,
        total_sales DECIMAL(10,2) NOT NULL,
        total_minutes INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(table_id, summary_date)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS weekly_summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL,
        year_week TEXT NOT NULL,
        week_start DATE NOT NULL,
        week_end DATE NOT NULL,
        total_sales DECIMAL(10,2) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(table_id, year_week)
    )
    """)
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS monthly_summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_id INTEGER NOT NULL,
        year_month TEXT NOT NULL,
        total_sales DECIMAL(10,2) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(table_id, year_month)
    )
    """)
    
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

# Functions for active session persistence
def save_active_session(table_id, session_data):
    """Persist active session to database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT OR REPLACE INTO active_sessions 
            (table_id, start_time, status, end_time, duration_minutes, 
             actual_duration_seconds, total_amount, session_time, 
             confirmed_payment_method, last_updated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            table_id,
            session_data['start_time'].isoformat() if isinstance(session_data['start_time'], datetime) else session_data['start_time'],
            session_data.get('status', 'active'),
            session_data.get('end_time').isoformat() if session_data.get('end_time') and isinstance(session_data.get('end_time'), datetime) else session_data.get('end_time'),
            session_data.get('duration_minutes'),
            session_data.get('actual_duration_seconds'),
            session_data.get('total_amount'),
            session_data.get('session_time'),
            session_data.get('confirmed_payment_method'),
            datetime.now().isoformat()
        ))
        
        conn.commit()
        print(f"DEBUG: Active session persisted for table {table_id}")
    except Exception as e:
        print(f"ERROR: Failed to persist active session: {e}")
        conn.rollback()
    finally:
        conn.close()

def load_active_sessions():
    """Load all active sessions from database on startup"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT table_id, start_time, status, end_time, duration_minutes,
               actual_duration_seconds, total_amount, session_time, 
               confirmed_payment_method
        FROM active_sessions
    """)
    
    sessions = {}
    for row in cursor.fetchall():
        table_id = row[0]
        sessions[table_id] = {
            'start_time': datetime.fromisoformat(row[1]),
            'status': row[2],
            'end_time': datetime.fromisoformat(row[3]) if row[3] else None,
            'duration_minutes': row[4],
            'actual_duration_seconds': row[5],
            'total_amount': row[6],
            'session_time': row[7],
            'confirmed_payment_method': row[8],
            'table_id': table_id
        }
    
    conn.close()
    
    if sessions:
        print(f"DEBUG: Loaded {len(sessions)} active session(s) from database: {list(sessions.keys())}")
    
    return sessions

def remove_active_session(table_id):
    """Remove active session from persistence after completion"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM active_sessions WHERE table_id = ?", (table_id,))
    
    conn.commit()
    conn.close()
    
    print(f"DEBUG: Removed persisted active session for table {table_id}")

# Functions for pending payment persistence
def save_pending_payment(payment_id, payment_data): 
    """Persist pending payment to database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT OR REPLACE INTO pending_payments 
            (payment_id, table_id, amount, payment_method, status, 
             duration, session_time, created_at, confirmed_at, last_updated)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            payment_id,
            payment_data['table_id'],
            payment_data['amount'],
            payment_data['payment_method'],
            payment_data.get('status', 'pending'),
            payment_data.get('duration'),
            payment_data.get('session_time'),
            payment_data['created_at'].isoformat() if isinstance(payment_data['created_at'], datetime) else payment_data['created_at'],
            payment_data.get('confirmed_at').isoformat() if payment_data.get('confirmed_at') and isinstance(payment_data.get('confirmed_at'), datetime) else payment_data.get('confirmed_at'),
            datetime.now().isoformat()
        ))
        
        conn.commit()
        print(f"DEBUG: Pending payment persisted: {payment_id}")
    except Exception as e:
        print(f"ERROR: Failed to persist pending payment: {e}")
        conn.rollback()
    finally:
        conn.close()

def load_pending_payments():
    """Load all pending payments from database on startup"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT payment_id, table_id, amount, payment_method, status,
               duration, session_time, created_at, confirmed_at
        FROM pending_payments
    """)
    
    payments = {}
    for row in cursor.fetchall():
        payment_id = row[0]
        payments[payment_id] = {
            'id': payment_id,
            'table_id': row[1],
            'amount': row[2],
            'payment_method': row[3],
            'status': row[4],
            'duration': row[5],
            'session_time': row[6],
            'created_at': datetime.fromisoformat(row[7]),
            'confirmed_at': datetime.fromisoformat(row[8]) if row[8] else None
        }
    
    conn.close()
    
    if payments:
        print(f"DEBUG: Loaded {len(payments)} pending payment(s) from database")
    
    return payments

def remove_pending_payment(payment_id):
    """Remove pending payment from persistence after completion"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("DELETE FROM pending_payments WHERE payment_id = ?", (payment_id,))
    
    conn.commit()
    conn.close()
    
    print(f"DEBUG: Removed persisted pending payment: {payment_id}")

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

def get_sessions_by_date_with_export_option(table_id, target_date, include_exported=False):
    """Get sessions for a specific table and date with option to include exported sessions"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT id, table_id, start_time, end_time, duration_minutes, duration_seconds,
               total_amount, payment_method, status, exported, created_at
        FROM sessions 
        WHERE table_id = ? AND DATE(created_at) = ? AND status = 'completed'
    """
    params = [table_id, target_date]
    
    if not include_exported:
        query += " AND exported = 0"
    
    query += " ORDER BY created_at DESC"
    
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
    """Get sales analytics data for a table - uses both live sessions and historical summaries"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Ensure display flags exist
    add_display_flags_to_summaries()
    
    # DAILY RECORDS - Hybrid approach
    cursor.execute("""
        SELECT DATE(created_at) as date, 
               COUNT(*) as sessions_count,
               SUM(total_amount) as total_sales,
               SUM(duration_minutes) as total_minutes
        FROM sessions 
        WHERE table_id = ? AND status = 'completed' AND exported = 0
        GROUP BY DATE(created_at)
    """, (table_id,))
    live_daily = cursor.fetchall()
    
    # Get historical data from summaries (for dates that were already exported/cleaned)
    cursor.execute("""
        SELECT summary_date as date,
               sessions_count,
               total_sales,
               total_minutes
        FROM daily_summaries 
        WHERE table_id = ?
        ORDER BY summary_date DESC
    """, (table_id,))
    summary_daily = cursor.fetchall()
    
    # Combine live + historical, avoiding duplicates
    daily_data = {}
    
    # Add live data first (most current)
    for row in live_daily:
        daily_data[row['date']] = dict(row)
    
    # Add historical data only if not already covered by live data
    for row in summary_daily:
        if row['date'] not in daily_data:
            daily_data[row['date']] = dict(row)
    
    # Sort by date and limit to 30 most recent
    daily_records = sorted(daily_data.values(), 
                          key=lambda x: x['date'], 
                          reverse=True)[:30]
    
    # WEEKLY RECORDS - Filter out hidden records
    cursor.execute("""
        SELECT year_week as week, week_start, week_end, total_sales
        FROM weekly_summaries 
        WHERE table_id = ? AND (hidden_from_display = 0 OR hidden_from_display IS NULL)
        ORDER BY year_week DESC
        LIMIT 10
    """, (table_id,))
    weekly_from_summaries = cursor.fetchall()
    
    if len(weekly_from_summaries) == 0:
        # Fallback: Calculate from live sessions if no summaries exist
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
    else:
        # Use summaries + recent live data for current week
        current_week = datetime.now().strftime('%Y-W%W')
        
        # Get current week's live data
        cursor.execute("""
            SELECT strftime('%Y-W%W', created_at) as week,
                   MIN(DATE(created_at)) as week_start,
                   MAX(DATE(created_at)) as week_end,
                   SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed' 
            AND strftime('%Y-W%W', created_at) = ?
            GROUP BY strftime('%Y-W%W', created_at)
        """, (table_id, current_week))
        current_week_live = cursor.fetchone()
        
        weekly_records = []
        
        # Add current week's live data if it exists
        if current_week_live:
            weekly_records.append(dict(current_week_live))
        
        # Add historical weeks, but skip current week if we already added it
        for row in weekly_from_summaries:
            if not current_week_live or row['week'] != current_week:
                weekly_records.append(dict(row))
        
        # Sort by week and limit to 10
        weekly_records = sorted(weekly_records, 
                               key=lambda x: x['week'], 
                               reverse=True)[:10]
    
    # MONTHLY RECORDS - Filter out hidden records
    cursor.execute("""
        SELECT year_month as month, total_sales
        FROM monthly_summaries 
        WHERE table_id = ? AND (hidden_from_display = 0 OR hidden_from_display IS NULL)
        ORDER BY year_month DESC
        LIMIT 12
    """, (table_id,))
    monthly_from_summaries = cursor.fetchall()
    
    if len(monthly_from_summaries) == 0:
        # Fallback: Calculate from live sessions if no summaries exist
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
    else:
        # Use summaries + recent live data for current month
        current_month = datetime.now().strftime('%Y-%m')
        
        # Get current month's live data
        cursor.execute("""
            SELECT strftime('%Y-%m', created_at) as month,
                   SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed' 
            AND strftime('%Y-%m', created_at) = ?
            GROUP BY strftime('%Y-%m', created_at)
        """, (table_id, current_month))
        current_month_live = cursor.fetchone()
        
        monthly_records = []
        
        # Add current month's live data if it exists
        if current_month_live:
            monthly_records.append(dict(current_month_live))
        
        # Add historical months, but skip current month if already added it
        for row in monthly_from_summaries:
            if not current_month_live or row['month'] != current_month:
                monthly_records.append(dict(row))
        
        # Sort by month and limit to 12
        monthly_records = sorted(monthly_records, 
                                key=lambda x: x['month'], 
                                reverse=True)[:12]
    
    conn.close()
    
    return {
        'daily': daily_records,
        'weekly': [dict(row) for row in weekly_records],
        'monthly': [dict(row) for row in monthly_records]
    }

# Function to populate summary tables
def update_summary_tables(table_id, target_date=None):
    """Update summary tables with aggregated data - backup for future use"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        if target_date is None:
            # Update all missing summaries
            date_condition = ""
            params = [table_id]
        else:
            # Update specific date
            date_condition = "AND DATE(created_at) = ?"
            params = [table_id, target_date]
        
        # Update daily summaries
        cursor.execute(f"""
            INSERT OR REPLACE INTO daily_summaries (table_id, summary_date, sessions_count, total_sales, total_minutes)
            SELECT 
                table_id,
                DATE(created_at) as summary_date,
                COUNT(*) as sessions_count,
                SUM(total_amount) as total_sales,
                SUM(duration_minutes) as total_minutes
            FROM sessions 
            WHERE table_id = ? AND status = 'completed' {date_condition}
            GROUP BY table_id, DATE(created_at)
        """, params)
        
        # Update weekly summaries
        cursor.execute(f"""
            INSERT OR REPLACE INTO weekly_summaries (table_id, year_week, week_start, week_end, total_sales)
            SELECT 
                table_id,
                strftime('%Y-W%W', created_at) as year_week,
                MIN(DATE(created_at)) as week_start,
                MAX(DATE(created_at)) as week_end,
                SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed' {date_condition}
            GROUP BY table_id, strftime('%Y-W%W', created_at)
        """, params)
        
        # Update monthly summaries
        cursor.execute(f"""
            INSERT OR REPLACE INTO monthly_summaries (table_id, year_month, total_sales)
            SELECT 
                table_id,
                strftime('%Y-%m', created_at) as year_month,
                SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed' {date_condition}
            GROUP BY table_id, strftime('%Y-%m', created_at)
        """, params)
        
        conn.commit()
        print(f"Summary tables updated successfully for table {table_id}")
        
    except Exception as e:
        print(f"Error updating summary tables: {e}")
        conn.rollback()
    finally:
        conn.close()

# Create backups before deletion
def cleanup_old_exported_sessions(table_id, days_old=30):
    """Delete exported sessions older than specified days"""
    cutoff_date = (datetime.now() - timedelta(days=days_old)).date()
    
    # Create backup summaries before deletion
    print(f"Creating summary backups before cleanup for table {table_id}")
    update_summary_tables(table_id)
    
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

def add_display_flags_to_summaries():
    """Add display flags to summary tables if they don't exist"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Add hidden_from_display column to weekly_summaries
        cursor.execute("PRAGMA table_info(weekly_summaries)")
        weekly_columns = [column[1] for column in cursor.fetchall()]
        if 'hidden_from_display' not in weekly_columns:
            cursor.execute("ALTER TABLE weekly_summaries ADD COLUMN hidden_from_display BOOLEAN DEFAULT 0")
        
        # Add hidden_from_display column to monthly_summaries
        cursor.execute("PRAGMA table_info(monthly_summaries)")
        monthly_columns = [column[1] for column in cursor.fetchall()]
        if 'hidden_from_display' not in monthly_columns:
            cursor.execute("ALTER TABLE monthly_summaries ADD COLUMN hidden_from_display BOOLEAN DEFAULT 0")
        
        conn.commit()
        print("Display flags added to summary tables")
    except Exception as e:
        print(f"Error adding display flags: {e}")
        conn.rollback()
    finally:
        conn.close()

def hide_previous_weekly_records(table_id):
    """Hide all weekly summary records from display except the current week"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Get current week in format YYYY-Www
        current_week = datetime.now().strftime('%Y-W%W')
        
        # First, ensure summaries exist for all weeks with data
        cursor.execute("""
            INSERT OR IGNORE INTO weekly_summaries (table_id, year_week, week_start, week_end, total_sales)
            SELECT 
                table_id,
                strftime('%Y-W%W', created_at) as year_week,
                MIN(DATE(created_at)) as week_start,
                MAX(DATE(created_at)) as week_end,
                SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed'
            GROUP BY table_id, strftime('%Y-W%W', created_at)
        """, (table_id,))
        
        # Hide previous weeks (but keep the data)
        cursor.execute("""
            UPDATE weekly_summaries 
            SET hidden_from_display = 1
            WHERE table_id = ? AND year_week != ?
        """, (table_id, current_week))
        
        hidden_count = cursor.rowcount
        
        conn.commit()
        print(f"Hidden {hidden_count} weekly records for table {table_id}")
        
        return {
            'hidden_count': hidden_count,
            'current_week': current_week
        }
        
    except Exception as e:
        print(f"Error hiding weekly records: {e}")
        conn.rollback()
        raise e
    finally:
        conn.close()

def hide_previous_monthly_records(table_id):
    """Hide all monthly summary records from display except the current month"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Get current month in format YYYY-MM
        current_month = datetime.now().strftime('%Y-%m')
        
        # First, ensure summaries exist for all months with data
        cursor.execute("""
            INSERT OR IGNORE INTO monthly_summaries (table_id, year_month, total_sales)
            SELECT 
                table_id,
                strftime('%Y-%m', created_at) as year_month,
                SUM(total_amount) as total_sales
            FROM sessions 
            WHERE table_id = ? AND status = 'completed'
            GROUP BY table_id, strftime('%Y-%m', created_at)
        """, (table_id,))
        
        # Hide previous months (but keep the data)
        cursor.execute("""
            UPDATE monthly_summaries 
            SET hidden_from_display = 1
            WHERE table_id = ? AND year_month != ?
        """, (table_id, current_month))
        
        hidden_count = cursor.rowcount
        
        conn.commit()
        print(f"Hidden {hidden_count} monthly records for table {table_id}")
        
        return {
            'hidden_count': hidden_count,
            'current_month': current_month
        }
        
    except Exception as e:
        print(f"Error hiding monthly records: {e}")
        conn.rollback()
        raise e
    finally:
        conn.close()

def save_button_state(table_id, enabled):
    """Save button state to database"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT OR REPLACE INTO button_states (table_id, enabled, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
        ''', (table_id, 1 if enabled else 0))
        
        conn.commit()
        conn.close()
        print(f"DEBUG: Saved button state for table {table_id}: {enabled}")
    except Exception as e:
        print(f"ERROR: Failed to save button state: {e}")

def load_button_states():
    """Load all button states from database"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('SELECT table_id, enabled FROM button_states')
        rows = cursor.fetchall()
        conn.close()
        
        states = {}
        for row in rows:
            states[row['table_id']] = bool(row['enabled'])
        
        return states
    except Exception as e:
        print(f"ERROR: Failed to load button states: {e}")
        return {}

def init_button_states_db():
    """Initialize button states table"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS button_states (
                table_id INTEGER PRIMARY KEY,
                enabled INTEGER NOT NULL DEFAULT 1,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
        print("DEBUG: Button states table initialized")
    except Exception as e:
        print(f"ERROR: Failed to initialize button states table: {e}")