import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/config';
import LoadingAnimation from './Loading';

function ActivityLog({ setShowActivityLog, setShowOptions }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      console.log('Fetching activities from:', `${API_BASE_URL}/api/activity-logs/today`);
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/today`, {
        credentials: 'include'
      });
      
      console.log('ayaw lumabas amfotcha:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Activities received:', data.activities);
        setActivities(data.activities);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch activity logs:', response.status, errorData);
        setError(`Failed to fetch activity logs: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getTypeBadgeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'authentication':
        return 'bg-[#F44336]';
      case 'session':
        return 'bg-[#FFA500]';
      case 'payment':
        return 'bg-[#0EA920]';
      case 'sales':
        return 'bg-[#4A90E2]';
      default:
        return 'bg-gray-500';
    }
  };

  const today = new Date();
  const displayDate = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  if (loading) {
    return (
      <div 
        className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
        onClick={() => {setShowActivityLog(false); setShowOptions(false)}}
      >
        <div 
          className="bg-[#082137] px-10 py-13 rounded-2xl shadow-lg w-2xl text-center font-[sans-serif] border-4 border-[#D4AC54]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-center w-full"><LoadingAnimation /></div>
          <h1 className='font-[sans-serif] text-[#F5F5F5] font-bold text-xl mt-5'>Loading activity log...</h1>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
      onClick={() => {setShowActivityLog(false); setShowOptions(false)}}
    >
      <div 
        className="bg-[#082137] px-7 sm:px-10 py-13 rounded-2xl shadow-lg w-lg sm:w-3xl lg:w-4xl text-center font-[sans-serif] border-4 border-[#D4AC54] text-white max-h-[90vh] overflow-y-auto CustomScroll"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-[1.5em] sm:text-[1.7em] font-bold text-[#D4AC54] mb-2 text-center uppercase">
          {displayDate}
        </h2>
        <h3 className="text-[1.2em] font-semibold text-white mb-7">Activity Log</h3>

        {error ? (
          <div className="text-red-500 text-center py-10">
            <p>{error}</p>
          </div>
        ) : activities.length === 0 ? (
          <div className="text-gray-400 text-center py-10">
            <i className="fas fa-clipboard-list text-5xl mb-4 opacity-30"></i>
            <p>No activities recorded today</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b-2 border-[#D4AC54]">
                <tr>
                  <th className="pb-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em]">TIMESTAMP</th>
                  <th className="pb-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em] text-center">ACTION</th>
                  <th className="pb-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em] text-center">TYPE</th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity, index) => (
                  <tr 
                    key={activity.id} 
                    className={`border-b border-gray-700 hover:bg-[#13394A] transition-colors ${
                      index === activities.length - 1 ? 'border-b-0' : ''
                    }`}
                  >
                    <td className="py-4 text-[0.85em] sm:text-[0.95em] text-gray-300">
                      {formatTimestamp(activity.timestamp)}
                    </td>
                    <td className="py-4 text-[0.85em] sm:text-[0.95em]">
                      {activity.action}
                    </td>
                    <td className="py-4 text-center">
                      <span className={`${getTypeBadgeColor(activity.type)} px-3 py-1 rounded-full text-[0.75em] sm:text-[0.85em] font-semibold text-white`}>
                        {activity.type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button 
          className="bg-[#D4AC54] px-7 py-2 rounded-md cursor-pointer hover:bg-[#c69944] transition-all duration-300 mt-7"
          onClick={() => {setShowActivityLog(false); setShowOptions(false)}}
        >
          Close
        </button>
      </div>
    </div>
  );
}

export default ActivityLog;