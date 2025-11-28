from datetime import datetime, timedelta
import pytz
from db_helpers import get_db_connection
import time

# Define timezone at module level for consistency
ph_tz = pytz.timezone('Asia/Manila')

# Duplicate prevention tracking
last_logged_activities = {}  # {(table_id, action_type): timestamp}
DUPLICATE_PREVENTION_SECONDS = 2  # Prevent same action within 2 seconds

def init_activity_log_db():
    """Initialize activity log database table"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME NOT NULL,
        action TEXT NOT NULL,
        type TEXT NOT NULL,
        table_id INTEGER,
        user_id INTEGER,
        username TEXT,
        details TEXT,
        is_exported BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    # Check if is_exported column exists, if not add it (migration for existing tables)
    try:
        cursor.execute("SELECT is_exported FROM activity_logs LIMIT 1")
    except Exception:
        print("DEBUG: Adding is_exported column to activity_logs table")
        cursor.execute("""
            ALTER TABLE activity_logs 
            ADD COLUMN is_exported BOOLEAN DEFAULT 0
        """)
        conn.commit()
    
    # Create index for faster queries
    cursor.execute("""
    CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp 
    ON activity_logs(timestamp DESC)
    """)
    
    cursor.execute("""
    CREATE INDEX IF NOT EXISTS idx_activity_logs_date 
    ON activity_logs(DATE(timestamp))
    """)
    
    cursor.execute("""
    CREATE INDEX IF NOT EXISTS idx_activity_logs_exported 
    ON activity_logs(is_exported)
    """)
    
    conn.commit()
    conn.close()
    print("DEBUG: Activity log table initialized")

class ActivityLogService:
    @staticmethod
    def log_activity(action, activity_type, table_id=None, user_id=None, username=None, details=None):
        """Log an activity to the database with duplicate prevention"""
        try:
            # Duplicate prevention for table-related activities
            if table_id is not None:
                # Create a unique key for this activity type and table
                activity_key = (table_id, action)
                current_time = time.time()
                
                # Check if this same action was recently logged for this table
                if activity_key in last_logged_activities:
                    time_diff = current_time - last_logged_activities[activity_key]
                    if time_diff < DUPLICATE_PREVENTION_SECONDS:
                        print(f"DEBUG: DUPLICATE PREVENTED - {action} for table {table_id} (within {time_diff:.2f}s)")
                        return False
                
                # Record this activity
                last_logged_activities[activity_key] = current_time
                
                # Clean up old entries (older than 10 seconds)
                keys_to_remove = [
                    key for key, timestamp in last_logged_activities.items()
                    if current_time - timestamp > 10
                ]
                for key in keys_to_remove:
                    del last_logged_activities[key]
            
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Get current time in Philippine timezone
            local_now = datetime.now(ph_tz)
            
            cursor.execute("""
                INSERT INTO activity_logs (timestamp, action, type, table_id, user_id, username, details, is_exported)
                VALUES (?, ?, ?, ?, ?, ?, ?, 0)
            """, (
                local_now.strftime('%Y-%m-%d %H:%M:%S'),
                action,
                activity_type,
                table_id,
                user_id,
                username,
                details
            ))
            
            conn.commit()
            conn.close()
            
            print(f"DEBUG: Activity logged - {activity_type}: {action} at {local_now}")
            return True
            
        except Exception as e:
            print(f"ERROR: Failed to log activity: {e}")
            return False
    
    @staticmethod
    def get_today_activities():
        """Get all activities for today that are not exported"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Get today's date in Philippine timezone
            local_now = datetime.now(ph_tz)
            today_date = local_now.strftime('%Y-%m-%d')
            
            print(f"DEBUG get_today_activities: Current PH time = {local_now}, Querying for date = {today_date}")
            
            cursor.execute("""
                SELECT id, timestamp, action, type, table_id, username, details
                FROM activity_logs
                WHERE DATE(timestamp) = ? AND is_exported = 0
                ORDER BY timestamp DESC
            """, (today_date,))
            
            activities = []
            for row in cursor.fetchall():
                activities.append({
                    'id': row[0],
                    'timestamp': row[1],
                    'action': row[2],
                    'type': row[3],
                    'table_id': row[4],
                    'username': row[5],
                    'details': row[6]
                })
            
            conn.close()
            
            print(f"DEBUG get_today_activities: Found {len(activities)} activities for {today_date}")
            
            return activities
            
        except Exception as e:
            print(f"ERROR: Failed to get activities: {e}")
            return []
    
    @staticmethod
    def get_activities_by_date(target_date, exported_only=False):
        """Get activities for a specific date"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            print(f"DEBUG get_activities_by_date: Querying for date = {target_date}, exported_only = {exported_only}")
            
            if exported_only:
                cursor.execute("""
                    SELECT id, timestamp, action, type, table_id, username, details
                    FROM activity_logs
                    WHERE DATE(timestamp) = ? AND is_exported = 0
                    ORDER BY timestamp DESC
                """, (target_date,))
            else:
                cursor.execute("""
                    SELECT id, timestamp, action, type, table_id, username, details
                    FROM activity_logs
                    WHERE DATE(timestamp) = ? AND is_exported = 0
                    ORDER BY timestamp DESC
                """, (target_date,))
            
            activities = []
            for row in cursor.fetchall():
                activities.append({
                    'id': row[0],
                    'timestamp': row[1],
                    'action': row[2],
                    'type': row[3],
                    'table_id': row[4],
                    'username': row[5],
                    'details': row[6]
                })
            
            conn.close()
            
            print(f"DEBUG get_activities_by_date: Found {len(activities)} activities for {target_date}")
            
            return activities
            
        except Exception as e:
            print(f"ERROR: Failed to get activities by date: {e}")
            return []
    
    @staticmethod
    def get_recent_activities(limit=100):
        """Get recent activities with limit"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT id, timestamp, action, type, table_id, username, details
                FROM activity_logs
                WHERE is_exported = 0
                ORDER BY timestamp DESC
                LIMIT ?
            """, (limit,))
            
            activities = []
            for row in cursor.fetchall():
                activities.append({
                    'id': row[0],
                    'timestamp': row[1],
                    'action': row[2],
                    'type': row[3],
                    'table_id': row[4],
                    'username': row[5],
                    'details': row[6]
                })
            
            conn.close()
            return activities
            
        except Exception as e:
            print(f"ERROR: Failed to get recent activities: {e}")
            return []
    
    @staticmethod
    def mark_logs_as_exported(export_date):
        """Mark activity logs as exported for a specific date"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            print(f"DEBUG mark_logs_as_exported: Marking logs for date = {export_date}")
            
            cursor.execute("""
                UPDATE activity_logs
                SET is_exported = 1
                WHERE DATE(timestamp) = ? AND is_exported = 0
            """, (export_date,))
            
            updated_count = cursor.rowcount
            conn.commit()
            conn.close()
            
            print(f"DEBUG: Marked {updated_count} activity logs as exported for {export_date}")
            return updated_count
            
        except Exception as e:
            print(f"ERROR: Failed to mark logs as exported: {e}")
            return 0
    
    @staticmethod
    def get_unsaved_logs(exclude_date=None):
        """Get days with unsaved (not exported) activity logs"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Get current time in Philippine timezone
            local_now = datetime.now(ph_tz)
            
            print(f"DEBUG get_unsaved_logs: Current PH time = {local_now}, exclude_date = {exclude_date}")
            
            if exclude_date:
                cursor.execute("""
                    SELECT 
                        DATE(timestamp) as log_date,
                        COUNT(*) as activity_count
                    FROM activity_logs
                    WHERE is_exported = 0 
                    AND DATE(timestamp) != ?
                    GROUP BY DATE(timestamp)
                    ORDER BY log_date DESC
                """, (exclude_date,))
            else:
                cursor.execute("""
                    SELECT 
                        DATE(timestamp) as log_date,
                        COUNT(*) as activity_count
                    FROM activity_logs
                    WHERE is_exported = 0
                    GROUP BY DATE(timestamp)
                    ORDER BY log_date DESC
                """)
            
            unsaved_days = []
            for row in cursor.fetchall():
                unsaved_days.append({
                    'log_date': row[0],
                    'activity_count': row[1]
                })
            
            conn.close()
            
            print(f"DEBUG get_unsaved_logs: Found {len(unsaved_days)} unsaved days")
            for day in unsaved_days:
                print(f"  - {day['log_date']}: {day['activity_count']} activities")
            
            return unsaved_days
            
        except Exception as e:
            print(f"ERROR: Failed to get unsaved logs: {e}")
            return []
    
    @staticmethod
    def clear_old_logs(days_to_keep=90):
        """Clear activity logs older than specified days"""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Get current time in Philippine timezone
            local_now = datetime.now(ph_tz)
            cutoff_date = (local_now - timedelta(days=days_to_keep)).strftime('%Y-%m-%d')
            
            cursor.execute("""
                DELETE FROM activity_logs
                WHERE DATE(timestamp) < ?
            """, (cutoff_date,))
            
            deleted_count = cursor.rowcount
            conn.commit()
            conn.close()
            
            print(f"DEBUG: Cleared {deleted_count} old activity logs (older than {cutoff_date})")
            return deleted_count
            
        except Exception as e:
            print(f"ERROR: Failed to clear old logs: {e}")
            return 0