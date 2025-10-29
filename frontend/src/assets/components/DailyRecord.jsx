import './Components.css'
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/config';
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable';
import RJLogo from '../images/RJ-Logo.png'
import LoadingAnimation from './Loading';

function DailyTable({ tableID }) {
  const [sessionsData, setSessionsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showNoRecordsModal, setShowNoRecordsModal] = useState(false);
  const [showPostSaveConfirm, setShowPostSaveConfirm] = useState(false);
  const [pendingExportType, setPendingExportType] = useState(null);
  const [pendingSessionIds, setPendingSessionIds] = useState([]);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [unsavedDays, setUnsavedDays] = useState([]);
  const [exportingUnsaved, setExportingUnsaved] = useState(false);

  // Debug logging
  console.log('DailyTable received tableID:', tableID);

  useEffect(() => {
    if (tableID && tableID !== 'undefined') {
      fetchSessionsData();
      checkUnsavedRecords();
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

  // This is only to display the current time in "Export Confirmation"
  const currentTime = today.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })

  const filterTodaysSessions = () => {
    const dateToday = today;
    return sessionsData.filter(session => {
      const sessionDate = new Date(session.created_at);
      return sessionDate.toDateString() === dateToday.toDateString();
    });
  };

  const exportDailySalesPDF = async () => {
  console.log("PDF Export initiated");
  
  try {
    // Step 1: Get data WITHOUT marking as exported
    const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}/prepare-export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        setShowNoRecordsModal(true);
        return;
      }
      throw new Error(errorData.error || 'Export failed');
    }

    const exportData = await response.json();
    const todaySessions = exportData.sessions;

    if (!todaySessions || todaySessions.length === 0) {
      setShowNoRecordsModal(true);
      return;
    }

    // Step 2: Generate and trigger PDF download
    const dateToday = today;
    const displayDate = dateToday.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const docImage = RJLogo;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.addImage(docImage, 'PNG', 15, 20, 25, 25);
    doc.text(`RJ Billiards`, 45, 27);
    doc.text(`4th Floor KB Arizona Tower`, 45, 34);
    doc.text(`838 Padre Campa Street. Sampaloc, Manila`, 45, 41);

    doc.setLineWidth(0.5);
    doc.line(14, 50, 196, 50);

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(`Sales Report - ${displayDate}`, 15 ,67);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12.5);
    doc.text(`Table ${tableID}`, 16, 82);

    doc.text(`Total Session: ${filterTodaysSessions().length}`, 161, 82);
    doc.setLineWidth(0.5);
    doc.line(14, 92, 196, 92);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.text("Report Generated on: ", 16, 107);

    doc.setFont('helvetica', 'bolditalic');
    doc.text(`${displayDate}, ${currentTime}`, 55, 107);

    doc.setFont('helvetica', 'normal');
    
    const tableColumn = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
    const tableRows = todaySessions.map(session => [
      formatTimeToHMS(session),
      `P ${(session.total_amount || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`,
      formatPaymentMethod(session.payment_method),
      formatDateTime(session.created_at)
    ]);

    const totalSales = todaySessions.reduce((total, session) => total + (session.total_amount || 0), 0);

    tableRows.push([
      'Total:', // or leave empty if you want to align it differently
      `P ${totalSales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`,
      '',
      ''
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 112,
      styles: { fontSize: 11.5, lineWidth: 0.3, lineColor: 'black' },
      headStyles: { fillColor: [212, 172, 84] },
      didParseCell: function(lastRow) {
        if (lastRow.row.index === tableRows.length - 1) {
          lastRow.cell.styles.fontStyle = 'bold';
          lastRow.cell.styles.fontSize = 14;
        }
      }
    });

    doc.setFont("helvetica", "bold")
    
    // Save the PDF (triggers browser download dialog)
    doc.save(`${displayDate} - Sales for Table ${tableID}.pdf`);

    // Step 3: Show post-save confirmation with the session IDs
    setPendingExportType("PDF");
    setPendingSessionIds(exportData.session_ids); // Store session IDs for later
    setShowPostSaveConfirm(true);
    
    console.log(`Successfully prepared PDF export for ${exportData.export_count} sessions`);

  } catch (error) {
    console.error('PDF Export error:', error);
    alert('Failed to export PDF: ' + error.message);
  }
};

const exportDailySalesCSV = async () => {
  console.log("CSV Export initiated");

  try {
    // Step 1: Get data WITHOUT marking as exported
    const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}/prepare-export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 404) {
        setShowNoRecordsModal(true);
        return;
      }
      throw new Error(errorData.error || 'Export failed');
    }

    const exportData = await response.json();
    const todaySessions = exportData.sessions;

    if (!todaySessions || todaySessions.length === 0) {
      setShowNoRecordsModal(true);
      return;
    }

    // Step 2: Generate and trigger CSV download
    const totalSalesToday = todaySessions.reduce((total, session) => total + (session.total_amount || 0), 0);

    const headers = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
    
    // Setup CSV Content (Data) in readable way
    const csvRows = [
      headers.join(","),
      ...todaySessions.map(session => [
        formatTimeToHMS(session),
        `P ${(session.total_amount || 0).toFixed(2)}`,
        formatPaymentMethod(session.payment_method),
        formatDateTime(session.created_at)
      ].join(","))
    ];

    // This push the total in a empty cell.
    csvRows.push(`\nTotal:,P ${(totalSalesToday || 0).toFixed(2)}`); 

    // This prepares the data to be downloaded as a CSV file
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");

    const todayDate = new Date().toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });

    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${todayDate} - Sales for Table ${tableID}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Step 3: Show post-save confirmation with the session IDs
    setPendingExportType("CSV");
    setPendingSessionIds(exportData.session_ids); // Store session IDs for later
    setShowPostSaveConfirm(true);
    
    console.log(`Successfully prepared CSV export for ${exportData.export_count} sessions`);

  } catch (error) {
    console.error('CSV Export error:', error);
    alert('Failed to export CSV: ' + error.message);
  }
};

// Function to confirm export and mark as exported in database
const confirmExport = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}/confirm-export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        session_ids: pendingSessionIds
      })
    });

    if (!response.ok) {
      throw new Error('Failed to confirm export');
    }

    console.log('Export confirmed successfully');
    
    // Refresh the table to show cleared records
    fetchSessionsData();
    
    // Close modal and cleanup
    setShowPostSaveConfirm(false);
    setPendingExportType(null);
    setPendingSessionIds([]);
    
  } catch (error) {
    console.error('Error confirming export:', error);
    alert('Failed to confirm export: ' + error.message);
  }
};

const checkUnsavedRecords = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}/check-unsaved`);
    if (response.ok) {
      const data = await response.json();
      if (data.has_unsaved) {
        setUnsavedDays(data.unsaved_days);
        setShowUnsavedModal(true);
      } else {
        // No unsaved records - close modal after brief delay
        setUnsavedDays([]);
        setTimeout(() => {
          setShowUnsavedModal(false);
        }, 300); // Small delay for smooth transition
      }
    }
  } catch (error) {
    console.error('Error checking unsaved records:', error);
  }
};

const exportUnsavedRecords = async (exportType, targetDate) => {
  setExportingUnsaved(true);
  
  try {
    // Get data for the specific date
    const response = await fetch(`${API_BASE_URL}/api/sessions/${tableID}/prepare-export-date`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ date: targetDate })
    });

    if (!response.ok) {
      throw new Error('Failed to prepare export');
    }

    const exportData = await response.json();
    const sessions = exportData.sessions;

    if (exportType === 'PDF') {
      await generatePDFForDate(sessions, targetDate, exportData.session_ids);
    } else {
      await generateCSVForDate(sessions, targetDate, exportData.session_ids);
    }
    
  } catch (error) {
    console.error('Export error:', error);
    alert('Failed to export: ' + error.message);
  } finally {
    setExportingUnsaved(false);
  }
};

const generatePDFForDate = async (sessions, targetDate, sessionIds) => {
  const exportDate = new Date(targetDate);
  const displayYesterdayDate = exportDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const dateToday = today;
    const displayTodayDate = dateToday.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

  const docImage = RJLogo;
  const doc = new jsPDF();
  doc.setFontSize(12);
  doc.addImage(docImage, 'PNG', 15, 20, 25, 25);
  doc.text(`RJ Billiards`, 45, 27);
  doc.text(`4th Floor KB Arizona Tower`, 45, 34);
  doc.text(`838 Padre Campa Street. Sampaloc, Manila`, 45, 41);

  doc.setLineWidth(0.5);
  doc.line(14, 50, 196, 50);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`Sales Report - ${displayYesterdayDate}`, 15, 67);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12.5);
  doc.text(`Table ${tableID}`, 16, 82);

  doc.text(`Total Session: ${sessions.length}`, 161, 82);
  doc.setLineWidth(0.5);
  doc.line(14, 92, 196, 92);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(11);
  doc.text("Report Generated on: ", 16, 107);

  doc.setFont('helvetica', 'bolditalic');
  doc.text(`${displayTodayDate}, ${currentTime}`, 55, 107);

  doc.setFont('helvetica', 'normal');

  const tableColumn = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
  const tableRows = sessions.map(session => [
    formatTimeToHMS(session),
    `P ${(session.total_amount || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`,
    formatPaymentMethod(session.payment_method),
    formatDateTime(session.created_at)
  ]);

  const totalSales = sessions.reduce((total, session) => total + (session.total_amount || 0), 0);
  tableRows.push(['Total:', `P ${totalSales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`, '', '']);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 113,
    styles: { fontSize: 11.5, lineWidth: 0.3, lineColor: 'black' },
    headStyles: { fillColor: [212, 172, 84] },
    didParseCell: function(lastRow) {
      if (lastRow.row.index === tableRows.length - 1) {
        lastRow.cell.styles.fontStyle = 'bold';
        lastRow.cell.styles.fontSize = 14;
      }
    }
  });

  doc.setFont("helvetica", "bold");
  doc.save(`${displayYesterdayDate} - Sales for Table ${tableID}.pdf`);

  // Confirm export and refresh
  await confirmExportForDate(sessionIds);
};

const generateCSVForDate = async (sessions, targetDate, sessionIds) => {
  const exportDate = new Date(targetDate);
  const displayDate = exportDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const totalSales = sessions.reduce((total, session) => total + (session.total_amount || 0), 0);
  const headers = ["Time Played", "Price", "Mode of Payment", "Payment Timestamp"];
  
  const csvRows = [
    headers.join(","),
    ...sessions.map(session => [
      formatTimeToHMS(session),
      `P ${(session.total_amount || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`,
      formatPaymentMethod(session.payment_method),
      formatDateTime(session.created_at)
    ].join(","))
  ];

  csvRows.push(`\nTotal:,P ${totalSales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`);

  const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");

  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${displayDate} - Sales for Table ${tableID}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Confirm export and refresh
  await confirmExportForDate(sessionIds);
};

const confirmExportForDate = async (sessionIds) => {
  try {
    await fetch(`${API_BASE_URL}/api/sessions/${tableID}/confirm-export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ session_ids: sessionIds })
    });
    
    // Refresh both unsaved check and main data
    await Promise.all([
      checkUnsavedRecords(),
      fetchSessionsData()
    ]);
    
  } catch (error) {
    console.error('Error confirming export:', error);
  }
};

  if (loading) {
    <div className="flex justify-center flex-col gap-y-7 items-center min-h-screen bg-slate-800">
      <LoadingAnimation/>
      <h1 className='font-[sans-serif] text-[#F5F5F5] font-bold text-xl'>Loading daily sales data.</h1>
    </div>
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
                      ₱ {(session.total_amount || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}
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

      <div className='flex justify-center items-center flex-col xl:flex-row mb-15 gap-7 xl:gap-111 2xl:gap-136 mt-10'>

        <div className='flex gap-x-12 xl:gap-x-5'>
          <button 
            onClick={() => window.location.href = '/home'}
            className='bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase'
          >
            Back
          </button>

          <button
            onClick={() => setShowConfirm(true)}
            className="bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase"
          >
            Save
          </button>
        </div>

        <div className='flex gap-x-7 me-0 xl:me-4'>
          
          <div className='border-2 py-2.5 px-7 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] w-50 text-center'>
            Today's Session: <span className='text-[#FFA500]'>{filterTodaysSessions().length}</span>
          </div>

          <div className='border-2 py-2.5 px-12 bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] font-bold font-[sans-serif] w-45 text-center'>
            ₱ {calculateTotalSales().toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}
          </div>
        </div>
   
      </div>

 
       {showConfirm && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowConfirm(false)}
          >
            <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <i onClick={() => setShowConfirm(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
              </div>
              <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
              <p className="mb-8 text-white">Do you want to save today's sales record and <span className='font-bold text-[#D4AC54] uppercase'>clear</span> today's record?</p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => { exportDailySalesPDF(); setShowConfirm(false); }}
                  className="bg-[#D4AC54] font-bold text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Save as PDF
                </button>
                <button
                  onClick={() => {exportDailySalesCSV(); setShowConfirm(false)}}
                  className="bg-[#D4AC54] font-bold px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer text-white"
                >
                  Save as CSV
                </button>
              </div>
            </div>
          </div>
        )}

        {showPostSaveConfirm && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowPostSaveConfirm(false)}
          >
            <div className="bg-[#13394A] px-12 py-10 rounded-3xl shadow-lg max-w-md lg:max-w-xl text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
              </div>
              <i className="fa-solid fa-circle-question text-[#D4AC54] text-[5em] lg:text-[7em] mb-3"></i>
              <h1 className='mb-5 uppercase font-bold text-white'>Confirm Export</h1>
              <p className="mb-8 line leading-7 text-white">
                A <span className='text-[#D4AC54] font-bold'>{pendingExportType}</span> download for <strong className='text-[#D4AC54]'>{today.toDateString()}</strong> records was initiated as of <strong className='text-[#D4AC54]'>{currentTime}</strong>. Did you successfully save the file?
              </p>
              <div className="flex justify-center gap-3 mb-10">
                <button
                  onClick={confirmExport}
                  className="bg-[#28a745] text-white px-7 lg:px-9 py-3.5 rounded-3xl hover:bg-[#218838] transition-bg duration-500 cursor-pointer"
                >
                  Yes, Clear Records
                </button>
                <button
                  onClick={() => {
                    setShowPostSaveConfirm(false);
                    setPendingExportType(null);
                    setPendingSessionIds([]);
                  }}
                  className="bg-[#dc3545] text-white px-7 lg:px-10 py-3.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  No, Keep Records
                </button>
              </div>

              <p className=' text-[0.9em] text-white italic'><strong className='text-[#D4AC54]'>Note:</strong> Failure to save daily records may lead to data loss.</p>
            </div>
          </div>
        )}

        {showNoRecordsModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowNoRecordsModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-13 rounded-3xl shadow-lg max-w-sm text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <i className="fa-solid fa-circle-info text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 uppercase font-bold text-white'>Nothing to Save</h1>
              <p className="mb-5 text-white">No records found for <strong className='text-[#D4AC54]'>{today.toDateString()}</strong></p>
                 <button
                  onClick={() => setShowNoRecordsModal(false)}
                  className="bg-[#007BFF] text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer "
                >
                  Cancel
                </button>
            </div>
          </div>
        )}

        {showUnsavedModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
            <div className="bg-[#13394A] px-10 py-10 rounded-3xl shadow-lg max-w-lg text-center font-[sans-serif] border-4 border-[#D4AC54]">
              <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Unsaved Records Detected</h1>
              <p className="mb-6 text-white leading-6">
                You have unsaved records from previous days. Please save them <strong className='text-[#D4AC54]'>as PDF (recommended)</strong> before proceeding:
              </p>
              
              <div className="max-h-48 overflow-y-auto mb-6 CustomScroll">
                {unsavedDays.map((day, index) => (
                  <div key={index} className="bg-[#0a2a36] p-4 rounded-lg mb-3 border border-[#D4AC54]/30">
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-left">
                        <div className="text-[#D4AC54] font-bold">
                          {new Date(day.record_date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="text-white text-sm">
                          {day.session_count} session(s) • ₱{parseFloat(day.total_amount).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => exportUnsavedRecords('PDF', day.record_date)}
                        disabled={exportingUnsaved}
                        className="bg-[#D4AC54] text-white px-4 py-2 rounded text-sm font-bold hover:opacity-85 transition-opacity duration-500 disabled:opacity-50 cursor-pointer"
                      >
                        {exportingUnsaved ? 'Saving...' : 'Save as PDF'}
                      </button>
                      <button
                        onClick={() => exportUnsavedRecords('CSV', day.record_date)}
                        disabled={exportingUnsaved}
                        className="bg-[#28a745] text-white px-4 py-2 rounded text-sm font-bold hover:opacity-85 transition-opacity duration-500 disabled:opacity-50 cursor-pointer"
                      >
                        {exportingUnsaved ? 'Saving...' : 'Save as CSV'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <p className="text-[#D4AC54] text-sm italic mb-6">
                Note: Today's records will remain visible after saving previous days.
              </p>
              
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => window.location.href = '/home'}
                  className="bg-[#D4AC54] text-white px-6 py-2 rounded text-sm font-bold hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );
}

export default DailyTable