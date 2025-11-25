from flask import Blueprint, jsonify, request
from services.activity_log_service import ActivityLogService
from routes.login import login_required

activity_log_bp = Blueprint('activity_log', __name__)

@activity_log_bp.route('/api/activity-logs/today', methods=['GET'])
@login_required
def get_today_activities():
    """Get all activities for today"""
    try:
        activities = ActivityLogService.get_today_activities()
        return jsonify({
            'success': True,
            'activities': activities
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500

@activity_log_bp.route('/api/activity-logs/date/<date>', methods=['GET'])
@login_required
def get_activities_by_date(date):
    """Get activities for a specific date"""
    try:
        activities = ActivityLogService.get_activities_by_date(date)
        return jsonify({
            'success': True,
            'activities': activities,
            'date': date
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500

@activity_log_bp.route('/api/activity-logs/recent', methods=['GET'])
@login_required
def get_recent_activities():
    """Get recent activities with optional limit"""
    try:
        limit = request.args.get('limit', 100, type=int)
        activities = ActivityLogService.get_recent_activities(limit)
        return jsonify({
            'success': True,
            'activities': activities
        }), 200
    except Exception as e:
        return jsonify({
            'error': f'Failed to fetch activities: {str(e)}'
        }), 500