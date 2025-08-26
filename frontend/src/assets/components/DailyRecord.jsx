import './Components.css'
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/config';
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable';
import RJLogo from '../images/RJ-Logo.png'

function DailyTable({ tableID }) {
  const [sessionsData, setSessionsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showAutoSaveModal, setShowAutoSaveModal] = useState(false);
  const [showNoRecordsModal, setshowNoRecordsModal] = useState(false);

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

  const today = new Date();

  const filterTodaysSessions = () => {
    const dateToday = today;
    return sessionsData.filter(session => {
      const sessionDate = new Date(session.created_at);
      return sessionDate.toDateString() === dateToday.toDateString();
    });
  };

  const exportPDF = () => {
    console.log("Ako ay Napindot")
    const todaySessions = filterTodaysSessions();
    if (todaySessions.length === 0) {
      setshowNoRecordsModal(true);
      return;
    }

    const dateToday = today;
    const displayDate = dateToday.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })

    const docImage = RJLogo;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.addImage(docImage, 'PNG', 15, 15, 30, 30)
    doc.text(`${displayDate} Sales Report for Table ${tableID}`, 50, 33);

    const tableColumn = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
    const tableRows = todaySessions.map(session => [
      formatTimeToHMS(session),
      `php ${(session.total_amount || 0).toFixed(2)}`,
      formatPaymentMethod(session.payment_method),
      formatDateTime(session.created_at)
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 53,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [212, 172, 84] },
    });

    const totalSales = todaySessions.reduce((total, session) => total + (session.total_amount || 0), 0);
    doc.text(`Total Sales: php ${totalSales.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`${displayDate} - Sales for ${tableID}.pdf`);

    const removeTodaySessions = sessionsData.filter(session => !todaySessions.includes(session));
    setSessionsData(removeTodaySessions);
  };


   const yesterdayDate = new Date();
   yesterdayDate.setDate(new Date().getDate() - 1);

  useEffect(() => {
    const autoSaveYesterday = async () => {

      const yesterdayRecords = sessionsData.filter(session => {
        const sessionDate = new Date(session.created_at);
        return sessionDate.toDateString() === yesterdayDate.toDateString();
      });

      if (yesterdayRecords.length > 0) {
        try {
          setShowAutoSaveModal(true);
          console.log("Yesterday's data auto-saved.");
        } catch (error) {
          console.error("Auto-save failed:", error);
        }
      }
    };

    autoSaveYesterday();
  }, [sessionsData]);

  const yesterdayRecords = () => {
    return sessionsData.filter(session => {
      const sessionDate = new Date(session.created_at);
      return sessionDate.toDateString() === yesterdayDate.toDateString();
    });
  };

  const exportYesterdayPDF = () => {
    console.log("Ako ay Napindot")
    const yesterdaySessions = yesterdayRecords();
    if (yesterdaySessions.length === 0) {
      alert("No records for today to save.");
      return;
    }

    const displayYesterdayDate = yesterdayDate.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })

    const docImage = RJLogo;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.addImage(docImage, 'PNG', 15, 15, 30, 30)
    doc.text(`${displayYesterdayDate} Sales Report for Table ${tableID}`, 50, 33);

    const tableColumn = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
    const tableRows = yesterdaySessions.map(session => [
      formatTimeToHMS(session),
      `php ${(session.total_amount || 0).toFixed(2)}`,
      formatPaymentMethod(session.payment_method),
      formatDateTime(session.created_at)
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 53,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [212, 172, 84] },
    });

    const totalSales = yesterdaySessions.reduce((total, session) => total + (session.total_amount || 0), 0);
    doc.text(`Total Sales: php ${totalSales.toFixed(2)}`, 14, doc.lastAutoTable.finalY + 10);
    doc.save(`${displayYesterdayDate} - Sales for ${tableID}.pdf`);

    const removeYesterdaySessions = sessionsData.filter(session => !yesterdaySessions.includes(session));
    setSessionsData(removeYesterdaySessions);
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

      <div className='flex justify-center items-center flex-col xl:flex-row mb-15 gap-7 xl:gap-20 mt-10'>
        <button 
          onClick={() => window.location.href = '/home'}
          className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'
        >
          BACK
        </button>

        <div className='border-2 py-2.5 px-12 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] w-42 text-center'>
          ₱ {calculateTotalSales().toFixed(2)}
        </div>

        <button
          onClick={() => setShowConfirm(true)}
          className="bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer"
        >
          Save PDF
        </button>
   
      </div>

 
       {showConfirm && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
            <div className="bg-[#F9FAFB] px-10 py-13 rounded-3xl shadow-lg max-w-sm text-center font-[sans-serif] border-4 border-[#FFA500]">
              <i className="fa-solid fa-triangle-exclamation text-[#FFA500] text-[5em] mb-3"></i>
              <h1 className='mb-5 uppercase font-bold'>Confirm Action</h1>
              <p className="mb-5">Do you want to save today's sales report and <span className='font-bold text-[#FFA500] uppercase'>clear</span> today's record?</p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => { exportPDF(); setShowConfirm(false); }}
                  className="bg-[#FFA500] text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Yes, Save
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="border-2 border-[#FFA500] px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer "
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {showAutoSaveModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
            <div className="bg-[#F9FAFB] px-10 py-13 rounded-3xl shadow-lg max-w-sm text-center font-[sans-serif] border-4 border-[#CC1616]">
              <i className="fa-solid fa-floppy-disk text-[#CC1616] text-[5em] mb-3"></i>
              <h1 className='mb-5 uppercase font-bold'>Save to Proceed</h1>
              <p className="mb-5">Unsaved records from <strong className='text-[#CC1616]'>{yesterdayDate.toDateString()}</strong> have been detected. Failure to save may result in <span className='font-bold text-[#CC1616] uppercase'>data loss.</span></p>
                <button
                  onClick={() => { exportYesterdayPDF(); setShowAutoSaveModal(false); }}
                  className="bg-[#CC1616] text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Save Now
                </button>
            </div>
          </div>
        )}

        {showNoRecordsModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
            <div className="bg-[#F9FAFB] px-10 py-13 rounded-3xl shadow-lg max-w-sm text-center font-[sans-serif] border-4 border-[#66B2FF]">
              <i className="fa-solid fa-circle-info text-[#0056B3] text-[5em] mb-3"></i>
              <h1 className='mb-5 uppercase font-bold'>Nothing to Save</h1>
              <p className="mb-5">No records found for <strong className='text-[#0056B3]'>{today.toDateString()}</strong></p>
                 <button
                  onClick={() => setshowNoRecordsModal(false)}
                  className="bg-[#007BFF] text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer "
                >
                  Cancel
                </button>
            </div>
          </div>
        )}
    </>
  );
}

export default DailyTable