def format_duration(minutes):
    """Format duration in minutes to HH:MM:SS format"""
    hours = minutes // 60
    mins = minutes % 60
    return f"{hours}:{mins:02d}:00"

def format_session_time(duration_seconds):
    """Format duration in seconds to HH:MM:SS format"""
    hours = duration_seconds // 3600
    minutes = (duration_seconds % 3600) // 60
    seconds = duration_seconds % 60
    return f"{hours}:{minutes:02d}:{seconds:02d}"

def calculate_elapsed_time(start_time, end_time=None):
    """Calculate elapsed time between start and end time"""
    from datetime import datetime
    
    if end_time is None:
        end_time = datetime.now()
    
    elapsed = end_time - start_time
    duration_seconds = int(elapsed.total_seconds())
    
    return {
        'duration_seconds': duration_seconds,
        'duration_minutes': duration_seconds // 60,
        'formatted_time': format_session_time(duration_seconds)
    }

def convert_session_to_dict(session_row):
    """Convert SQLite row to dictionary for JSON response"""
    return {
        'id': session_row['id'],
        'table_id': session_row['table_id'],
        'start_time': session_row['start_time'],
        'end_time': session_row['end_time'],
        'duration_minutes': session_row['duration_minutes'],
        'duration_seconds': session_row['duration_seconds'],
        'total_amount': float(session_row['total_amount']) if session_row['total_amount'] else 0,
        'payment_method': session_row['payment_method'],
        'status': session_row['status'],
        'exported': bool(session_row['exported']),
        'created_at': session_row['created_at']
    }

def format_currency(amount):
    """Format amount as currency"""
    return f"₱{amount:.2f}"

def format_percentage(value, total):
    """Format value as percentage of total"""
    if total == 0:
        return "0%"
    return f"{(value / total * 100):.1f}%"