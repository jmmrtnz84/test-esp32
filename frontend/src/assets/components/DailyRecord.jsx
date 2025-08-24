import './Components.css'
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'
import { API_BASE_URL } from '../utils/config';

function DailyTable({ tableID }) {
  const [sessionsData, setSessionsData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Debug logging
  console.log('DailyTable received tableID:', tableID);

  useEffect(() => {
    if (tableID && tableID !== 'undefined') {
      fetchSessionsData();
    } else {
      console.error('Invalid tableID:', tableID);
      setLoading(false);
    }
  }, [tableID]);

  const fetchSessionsData = async () => {
    try {
      console.log('Fetching sessions for table:', tableID);
      const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}`);
      console.log('Response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Sessions data:', data);
        setSessionsData(data.sessions || []);
      } else {
        console.error('Failed to fetch sessions:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching sessions data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeToHMS = (session) => {
    // Use actual duration_seconds if available, otherwise fall back to duration_minutes
    let totalSeconds;
    
    if (session.duration_seconds && session.duration_seconds > 0) {
      totalSeconds = session.duration_seconds;
    } else if (session.duration_minutes && session.duration_minutes > 0) {
      // Only use duration_minutes as fallback if duration_seconds is not available
      totalSeconds = session.duration_minutes * 60;
    } else {
      return '00:00:00';
    }
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    // Format as HH:MM:SS
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    
    // Format date as MM/DD/YYYY in local timezone
    const formattedDate = date.toLocaleDateString('en-US', { 
      month: '2-digit', 
      day: '2-digit', 
      year: 'numeric'
    });
    
    // Format time in 24-hour format (HH:MM:SS) in local timezone
    const formattedTime = date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    return `${formattedDate} | ${formattedTime}`;
  };

  const formatPaymentMethod = (method) => {
    if (!method) return 'Cash';
    switch (method.toLowerCase()) {
      case 'gcash':
        return 'GCash';
      case 'maya':
        return 'Maya';
      case 'cash':
        return 'Cash';
      default:
        return method.charAt(0).toUpperCase() + method.slice(1).toLowerCase();
    }
  };

  const calculateTotalSales = () => {
    return sessionsData.reduce((total, session) => total + (session.total_amount || 0), 0);
  };

  if (loading) {
    return <div className="text-white text-center">Loading session records...</div>;
  }

  if (!tableID || tableID === 'undefined') {
    return <div className="text-white text-center">Error: Invalid table ID</div>;
  }

  return (
    <>
      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-105 CustomScroll pr-4" style={{ maxHeight: '400px' }}>
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase text-[1em] 2xl:text-xl">
              <tr>
                <th className="px-20 py-6 rounded-tl-md rounded-bl-md">Time Played</th>
                <th className="px-20 py-6">Price</th>
                <th className="px-20 py-6">Mode of Payment</th>
                <th className="px-20 py-6 rounded-tr-md rounded-br-md">Payment Timestamp</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif] text-[1em] 2xl:text-[1.1em]">
              {sessionsData.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-gray-400 rounded-md">No session records found</td>
                </tr>
              ) : (
                sessionsData.map((session, index) => (
                  <tr key={session.id || index}>
                    <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">
                      {formatTimeToHMS(session)}
                    </td>
                    <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">
                      ₱ {(session.total_amount || 0).toFixed(2)}
                    </td>
                    <td className="py-6 border-2 border-[#D4AC54] border-l-0 border-r-0">
                      {formatPaymentMethod(session.payment_method)}
                    </td>
                    <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">
                      {formatDateTime(session.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col xl:flex-row 2xl:gap-[56.8em] xl:gap-199 mb-15'>
        <button 
          onClick={() => window.location.href = '/home'}
          className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer mt-5 2xl:mt-10'
        >
          BACK
        </button>

        <div className='border-2 py-2.5 px-12 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] me-0 xl:me-6 w-42 mt-5 2xl:mt-10 text-center'>
          ₱ {calculateTotalSales().toFixed(2)}
        </div>
      </div>
    </>
  );
}

export default DailyTable