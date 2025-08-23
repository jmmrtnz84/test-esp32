import './Components.css'
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'

const API_BASE_URL = 'http://192.168.1.6:5000';

function WeeklyTable({ tableID }) {
  const [weeklyData, setWeeklyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesData();
  }, [tableID]);

  const fetchSalesData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sales/${tableID}`);
      if (response.ok) {
        const data = await response.json();
        setWeeklyData(data.weekly || []);
      }
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatWeek = (weekStart, weekEnd) => {
    if (!weekStart || !weekEnd) return 'N/A';
    const start = new Date(weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const end = new Date(weekEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${start} - ${end}`;
  };

  const calculateTotalSales = () => {
    return weeklyData.reduce((total, record) => total + (record.total_sales || 0), 0);
  };

  if (loading) {
    return <div className="text-white text-center">Loading weekly records...</div>;
  }

  return (
    <>
      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-107 CustomScroll pr-4 mb-2" style={{ maxHeight: '400px' }}>
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase text-[1.2em]">
              <tr>
                <th className="px-55 py-6 rounded-tl-md rounded-bl-md">Week</th>
                <th className="px-55 py-6 rounded-tr-md rounded-br-md">Total Sales</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif] text-[1.1em]">
              {weeklyData.length === 0 ? (
                <tr>
                  <td colSpan="2" className="py-8 text-gray-400">No records found</td>
                </tr>
              ) : (
                weeklyData.map((record, index) => (
                  <tr key={index}>
                    <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">
                      {formatWeek(record.week_start, record.week_end)}
                    </td>
                    <td className="py-6 rounded-tr-md rounded-bl-md border-2 border-[#D4AC54] border-l-0">
                      ₱ {(record.total_sales || 0).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col xl:flex-row 2xl:gap-[47.8em] xl:gap-199 mb-15'>
        <button 
          onClick={() => window.location.href = '/home'}
          className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer 2xl:mt-10'
        >
          BACK
        </button>

        <div className='border-2 py-2.5 px-12 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] me-0 xl:me-6 w-42 2xl:mt-10 text-center'>
          ₱ {calculateTotalSales().toFixed(2)}
        </div>
      </div>
    </>
  );
}

export default WeeklyTable