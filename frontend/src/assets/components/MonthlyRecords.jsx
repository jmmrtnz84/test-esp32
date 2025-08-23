import './Components.css'
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'

const API_BASE_URL = 'http://192.168.1.6:5000';

function MonthlyTable({ tableID }) {
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalesData();
  }, [tableID]);

  const fetchSalesData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sales/${tableID}`);
      if (response.ok) {
        const data = await response.json();
        setMonthlyData(data.monthly || []);
      }
    } catch (error) {
      console.error('Error fetching sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatMonth = (monthString) => {
    if (!monthString) return 'N/A';
    const [year, month] = monthString.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const calculateTotalSales = () => {
    return monthlyData.reduce((total, record) => total + (record.total_sales || 0), 0);
  };

  if (loading) {
    return <div className="text-white text-center">Loading monthly records...</div>;
  }

  return (
    <>
      <div className='flex justify-center'>
        <div className="overflow-y-auto max-h-107 CustomScroll pr-4 mb-2">
          <table className='table-auto overflow-hidden border-separate border-spacing-y-7'>
            <thead className="bg-[#D4AC54] font-[sans-serif] text-[#5E1F2B] font-extrabold text-transform: uppercase text-[1.2em]">
              <tr>
                <th className="px-55 py-6 rounded-tl-md rounded-bl-md">Month</th>
                <th className="px-55 py-6 rounded-tr-md rounded-br-md">Total Sales</th>
              </tr>
            </thead>

            <tbody className="text-center bg-[#13394A] text-white border font-[sans-serif] text-[1.1em]">
              {monthlyData.length === 0 ? (
                <tr>
                  <td colSpan="2" className="py-8 text-gray-400">No records found</td>
                </tr>
              ) : (
                monthlyData.map((record, index) => (
                  <tr key={index}>
                    <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">
                      {formatMonth(record.month)}
                    </td>
                    <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">
                      ₱ {(record.total_sales || 0).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className='flex justify-center items-center flex-col xl:flex-row 2xl:gap-[48.5em] xl:gap-199 mb-15'>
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

export default MonthlyTable