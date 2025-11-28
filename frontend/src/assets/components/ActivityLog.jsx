import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/config';
import LoadingAnimation from './Loading';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import RJLogo from '../images/RJ-Logo.png';

function ActivityLog({ setShowActivityLog, setShowOptions }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfirmPDF, setShowConfirmPDF] = useState(false);
  const [showPostSaveConfirm, setShowPostSaveConfirm] = useState(false);
  const [showNoRecordsModal, setShowNoRecordsModal] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [unsavedDays, setUnsavedDays] = useState([]);
  const [exportingUnsaved, setExportingUnsaved] = useState(false);
  const [pendingExportDate, setPendingExportDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const navigateTo = useNavigate();

  const rowsPerPage = 10;
  const today = new Date();
  const currentTime = today.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  useEffect(() => {
    fetchActivities();
    checkUnsavedRecords();
  }, []);

  // Pagination calculations
  const totalPages = Math.ceil(activities.length / rowsPerPage);
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = activities.slice(indexOfFirstRow, indexOfLastRow);

  // Pagination handlers
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/today`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities);
      } else {
        const errorData = await response.json();
        setError(`Failed to fetch activity logs: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const checkUnsavedRecords = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/check-unsaved`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.has_unsaved) {
          setUnsavedDays(data.unsaved_days);
          setShowUnsavedModal(true);
        } else {
          setUnsavedDays([]);
          setTimeout(() => {
            setShowUnsavedModal(false);
          }, 300);
        }
      }
    } catch (error) {
      console.error('Error checking unsaved records:', error);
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

  const formatFullDateTime = (timestamp) => {
    const date = new Date(timestamp);
    const formattedDate = date.toLocaleDateString('en-US', { 
      month: '2-digit', 
      day: '2-digit', 
      year: 'numeric'
    });
    const formattedTime = date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    return `${formattedDate} | ${formattedTime}`;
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

  const displayDate = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const exportActivityLogPDF = async () => {
    console.log("PDF Export initiated for activity log");
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/prepare-export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include'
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
      const todayActivities = exportData.activities;

      if (!todayActivities || todayActivities.length === 0) {
        setShowNoRecordsModal(true);
        return;
      }

      // Generate PDF
      const dateToday = new Date();
      const displayDate = dateToday.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });

      const doc = new jsPDF();
      doc.setFontSize(12);
      doc.addImage(RJLogo, 'PNG', 15, 20, 25, 25);
      doc.text(`RJ Billiards`, 45, 27);
      doc.text(`4th Floor KB Arizona Tower`, 45, 34);
      doc.text(`838 Padre Campa Street. Sampaloc, Manila`, 45, 41);

      doc.setLineWidth(0.5);
      doc.line(14, 50, 196, 50);

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(`Activity Log - ${displayDate}`, 15, 67);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12.5);
      doc.text(`Total Activities: ${todayActivities.length}`, 16, 82);

      doc.setLineWidth(0.5);
      doc.line(14, 92, 196, 92);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(11);
      doc.text("Report Generated on: ", 16, 107);

      doc.setFont('helvetica', 'bolditalic');
      doc.text(`${displayDate}, ${currentTime}`, 55, 107);

      doc.setFont('helvetica', 'normal');
      
      const tableColumn = ["Timestamp", "Action", "Type"];
      const tableRows = todayActivities.map(activity => [
        formatFullDateTime(activity.timestamp),
        activity.action ? activity.action.replace(/₱/g, 'P') : activity.action,
        activity.type
      ]);

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 112,
        styles: { fontSize: 10, lineWidth: 0.3, lineColor: 'black' },
        headStyles: { fillColor: [212, 172, 84] },
        columnStyles: {
          0: { cellWidth: 45 },
          1: { cellWidth: 110 },
          2: { cellWidth: 30 }
        }
      });

      doc.setFont("helvetica", "bold");
      doc.save(`${displayDate} - Activity Log.pdf`);

      // Show post-save confirmation
      // Use the export_date from backend response (backend determines correct PH date)
      setPendingExportDate(exportData.export_date);
      setShowPostSaveConfirm(true);
      
      console.log(`Successfully prepared PDF export for ${exportData.export_count} activities`);

    } catch (error) {
      console.error('PDF Export error:', error);
      alert('Failed to export PDF: ' + error.message);
    }
  };

  const confirmExport = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/confirm-export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          export_date: pendingExportDate // This comes from backend's prepare-export response
        }),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to confirm export');
      }

      console.log('Export confirmed successfully');
      
      // Refresh the activity log
      await fetchActivities();
      await checkUnsavedRecords();
      
      setShowPostSaveConfirm(false);
      setPendingExportDate(null);
      
    } catch (error) {
      console.error('Error confirming export:', error);
      alert('Failed to confirm export: ' + error.message);
    }
  };

  const exportUnsavedRecords = async (targetDate) => {
    setExportingUnsaved(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/activity-logs/prepare-export-date`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ date: targetDate }),
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error('Failed to prepare export');
      }

      const exportData = await response.json();
      const activities = exportData.activities;

      await generatePDFForDate(activities, targetDate);
      
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export: ' + error.message);
    } finally {
      setExportingUnsaved(false);
    }
  };

  const generatePDFForDate = async (activities, targetDate) => {
    const exportDate = new Date(targetDate);
    const displayExportDate = exportDate.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const dateToday = new Date();
    const displayTodayDate = dateToday.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.addImage(RJLogo, 'PNG', 15, 20, 25, 25);
    doc.text(`RJ Billiards`, 45, 27);
    doc.text(`4th Floor KB Arizona Tower`, 45, 34);
    doc.text(`838 Padre Campa Street. Sampaloc, Manila`, 45, 41);

    doc.setLineWidth(0.5);
    doc.line(14, 50, 196, 50);

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(`Activity Log - ${displayExportDate}`, 15, 67);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12.5);
    doc.text(`Total Activities: ${activities.length}`, 16, 82);

    doc.setLineWidth(0.5);
    doc.line(14, 92, 196, 92);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.text("Report Generated on: ", 16, 107);

    doc.setFont('helvetica', 'bolditalic');
    doc.text(`${displayTodayDate}, ${currentTime}`, 55, 107);

    doc.setFont('helvetica', 'normal');

    const tableColumn = ["Timestamp", "Action", "Type"];
    const tableRows = activities.map(activity => [
      formatFullDateTime(activity.timestamp),
      activity.action ? activity.action.replace(/₱/g, 'P') : activity.action,
      activity.type
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 112,
      styles: { fontSize: 10, lineWidth: 0.3, lineColor: 'black' },
      headStyles: { fillColor: [212, 172, 84] },
      columnStyles: {
        0: { cellWidth: 45 },
        1: { cellWidth: 110 },
        2: { cellWidth: 30 }
      }
    });

    doc.setFont("helvetica", "bold");
    doc.save(`${displayExportDate} - Activity Log.pdf`);

    // Confirm export and refresh
    await confirmExportForDate(targetDate);
  };

  const confirmExportForDate = async (targetDate) => {
    try {
      await fetch(`${API_BASE_URL}/api/activity-logs/confirm-export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          export_date: targetDate
        }),
        credentials: 'include'
      });
      
      await Promise.all([
        checkUnsavedRecords(),
        fetchActivities()
      ]);
      
    } catch (error) {
      console.error('Error confirming export:', error);
    }
  };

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
    <>
      <div 
        className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
        onClick={() => {setShowActivityLog(false); setShowOptions(false)}}
      >
        <div 
          className={`bg-[#082137] px-7 sm:px-10 py-7 rounded-2xl shadow-lg w-lg sm:w-3xl lg:w-4xl text-center font-[sans-serif] border-4 border-[#D4AC54] text-white flex flex-col ${
            showConfirmPDF ? 'lg:w-xl' : ''
          }`}
          onClick={(e) => e.stopPropagation()}
          style={{ maxHeight: '90vh' }}
        >
          {/* Sticky Header */}
          <div className="flex-shrink-0">
            <h2 className="text-[1.5em] sm:text-[1.7em] font-bold text-[#D4AC54] mb-2 text-center uppercase">
              {displayDate}
            </h2>
            <h3 className="text-[1.2em] font-semibold text-white mb-7">Activity Log</h3>
          </div>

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
            <>
              {/* Table Container */}
              <div className="flex-1 overflow-hidden flex flex-col">
                {!showConfirmPDF && !showPostSaveConfirm ? (
                  <>
                    {/* Header */}
                      <div className="flex flex-col flex-1" style={{ maxHeight: '300px' }}>
                        
                        <table className="w-full flex-shrink-0">
                          <thead className="border-b-2 border-t-2 border-[#D4AC54] bg-[#082137]">
                            <tr>
                              <th className="py-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em] text-left" style={{ width: '160px' }}>TIMESTAMP</th>
                              <th className="py-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em] text-left">ACTION</th>
                              <th className="py-3 text-[#D4AC54] font-bold text-[0.9em] sm:text-[1em] text-center w-[135px]">TYPE</th>
                            </tr>
                          </thead>
                        </table>

                        <div className="overflow-y-auto CustomScroll flex-1">
                          <table className="w-full">
                            <tbody>
                              {currentRows.map((activity, index) => (
                                <tr 
                                  key={activity.id} 
                                  className={`border-b border-gray-700 hover:bg-[#13394A] transition-colors ${
                                    index === currentRows.length - 1 ? 'border-b-0' : ''
                                  }`}
                                >
                                  <td className="py-4 text-[0.85em] sm:text-[0.95em] text-gray-300 text-left" style={{ width: '160px' }}>
                                    {formatTimestamp(activity.timestamp)}
                                  </td>
                                  <td className="py-4 text-[0.85em] sm:text-[0.95em] text-left">
                                    {activity.action}
                                  </td>
                                  <td className="py-4 text-center" style={{ width: '112px' }}>
                                    <span className={`${getTypeBadgeColor(activity.type)} px-3 py-1 rounded-full text-[0.75em] sm:text-[0.85em] font-semibold text-white`}>
                                      {activity.type}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Pagination Control */}
                      {activities.length > 0 && (
                        <div className="border-t-2 border-[#D4AC54] flex justify-end items-center gap-2 pt-4 mb-4 flex-shrink-0">
                          {/* Previous Button */}
                          <button
                            onClick={goToPreviousPage}
                            disabled={currentPage === 1}
                            className={`px-1.5 py-1 rounded-[50%] text-[0.6em] font-[sans-serif] font-bold transition-all duration-300 ${
                              currentPage === 1
                                ? 'bg-[#13394A] opacity-75 text-gray-300 cursor-not-allowed'
                                : 'bg-[#D4AC54] text-white hover:opacity-85 cursor-pointer'
                            }`}
                          >
                            <i className="fa-solid fa-chevron-left"></i>
                          </button>

                          <div className="flex gap-1.5">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                              .filter(pageNum => {
                                const start = Math.max(1, currentPage - 1);
                                const end = Math.min(totalPages, start + 2);
                                return pageNum >= start && pageNum <= end;
                              })
                              .map(pageNum => (
                                <button
                                  key={pageNum}
                                  onClick={() => goToPage(pageNum)}
                                  className={`px-3 py-1 rounded-[50%] text-sm font-[sans-serif] font-bold transition-all duration-300 ${
                                    currentPage === pageNum
                                      ? 'bg-[#D4AC54] text-white scale-110'
                                      : 'bg-[#13394A] text-white border-2 border-[#D4AC54] hover:bg-[#D4AC54] hover:opacity-75 cursor-pointer'
                                  }`}
                                >
                                  {pageNum}
                                </button>
                              ))}
                          </div>

                          {/* Next Button */}
                          <button
                            onClick={goToNextPage}
                            disabled={currentPage === totalPages}
                            className={`px-1.5 py-1 rounded-[50%] text-[0.6em] font-[sans-serif] font-bold transition-all duration-300 ${
                              currentPage === totalPages
                                ? 'bg-[#13394A] opacity-75 text-gray-300 cursor-not-allowed'
                                : 'bg-[#D4AC54] text-white hover:opacity-85 cursor-pointer'
                            }`}
                          >
                            <i className="fa-solid fa-chevron-right"></i>
                          </button>
                        </div>
                      )}
                  </>
                ) : (
                  <>
                    {!showPostSaveConfirm ? (
                      <>
                        <div className='flex justify-center mb-7'>
                          <div className='border border-[#D4AC54]/80 bg-[#13394A] w-100 p-10 rounded-md'>
                            <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
                            <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
                            <p className="mb-8 text-white">Would you like to export today's activity log as a <span className='font-bold text-[#D4AC54] uppercase'>PDF</span> and <span className='font-bold text-[#D4AC54] uppercase'>clear</span> today's record?</p>
                            <div className="flex justify-center gap-3">
                              <button
                                onClick={() => { exportActivityLogPDF(); setShowConfirmPDF(false); }}
                                className="bg-[#D4AC54] font-bold text-white px-6 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                              >
                                Proceed
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className='flex justify-center mb-7'>
                        <div className='border border-[#D4AC54]/80 bg-[#13394A] w-140 p-10 rounded-md'>
                           <i className="fa-solid fa-circle-question text-[#D4AC54] text-[5em] lg:text-[7em] mb-3"></i>
                          <h1 className='mb-5 uppercase font-bold text-white'>Confirm Export</h1>
                          <p className="mb-8 line leading-7 text-white">
                            A <span className='text-[#D4AC54] font-bold'>PDF</span> download for <strong className='text-[#D4AC54]'>{today.toDateString()}</strong> activity log was initiated as of <strong className='text-[#D4AC54]'>{currentTime}</strong>. Did you successfully save the file?
                          </p>
                          <div className="flex justify-center gap-3">
                            <button
                              onClick={confirmExport}
                              className="bg-[#28a745] text-white px-7 lg:px-9 py-3.5 rounded-3xl hover:bg-[#218838] transition-bg duration-500 cursor-pointer"
                            >
                              Yes, Clear Records
                            </button>
                            <button
                              onClick={() => {
                                setShowPostSaveConfirm(false);
                                setPendingExportDate(null);
                              }}
                              className="bg-[#dc3545] text-white px-7 lg:px-10 py-3.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                            >
                              No, Keep Records
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                  </>
                )}

                
              </div>
            </>
          )}

          {/* Footer */}
          <div className="flex justify-center gap-4 flex-shrink-0">
            {activities.length > 0 && !showConfirmPDF && !showPostSaveConfirm &&(
              <button 
                className="bg-[#E74C3C] px-7 py-2 rounded-md cursor-pointer hover:opacity-85 transition-opacity duration-500"
                onClick={() => setShowConfirmPDF(true)}
              >
                Save as <i className="fa-solid fa-file-pdf text-xl"/>
              </button>
            )}

            {!showPostSaveConfirm && (
               <button 
                  className="bg-[#D4AC54] px-7 py-2 rounded-md cursor-pointer hover:bg-[#c69944] transition-all duration-300"
                  onClick={() => {setShowActivityLog(false); setShowOptions(false)}}
                >
                  Close
                </button>
            )}

             {showConfirmPDF && (
              <button 
                className="bg-[#E74C3C] px-5.5 py-2 rounded-md cursor-pointer hover:opacity-85 transition-all duration-300"
                onClick={() => {setShowConfirmPDF(false)}}
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* No Records Modal */}
      {showNoRecordsModal && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
        onClick={() => setShowNoRecordsModal(false)}
        >
          <div className="bg-[#13394A] px-10 py-13 rounded-3xl shadow-lg max-w-sm text-center font-[sans-serif] border-4 border-[#D4AC54]"
          onClick={(e) => e.stopPropagation()}
          >
            <i className="fa-solid fa-circle-info text-[#D4AC54] text-[5em] mb-3"></i>
            <h1 className='mb-5 uppercase font-bold text-white'>Nothing to Save</h1>
            <p className="mb-5 text-white">No activity log records found for <strong className='text-[#D4AC54]'>{today.toDateString()}</strong></p>
            <button
              onClick={() => setShowNoRecordsModal(false)}
              className="bg-[#D4AC54] text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Unsaved Records Modal */}
      {showUnsavedModal && unsavedDays.length > 0 && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
          <div className="bg-[#082137] px-10 py-10 rounded-3xl shadow-lg max-w-lg text-center font-[sans-serif] border-4 border-[#D4AC54] overflow-y-auto CustomScroll max-h-[100vh]">
            <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
            <h1 className='mb-5 text-white uppercase font-bold'>Unsaved Activity Logs Detected</h1>
            <p className="mb-6 text-white leading-6">
              You have unsaved activity logs from previous days. Please save them <strong className='text-[#D4AC54]'>as PDF</strong> before proceeding:
            </p>
            
            <div className="max-h-48 overflow-y-auto mb-6 CustomScroll">
              {unsavedDays.map((day, index) => (
                <div key={index} className="bg-[#13394A] p-4 rounded-lg mb-3 border border-[#D4AC54]/30">
                  <div className="flex justify-between items-center mb-3">
                    <div className="text-left">
                      <div className="text-[#D4AC54] font-bold">
                        {new Date(day.log_date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                      <div className="text-white text-sm">
                        {day.activity_count} activity log(s)
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => exportUnsavedRecords(day.log_date)}
                      disabled={exportingUnsaved}
                      className="bg-[#D4AC54] text-white px-4 py-2 rounded text-sm font-bold hover:opacity-85 transition-opacity duration-500 disabled:opacity-50 cursor-pointer"
                    >
                      {exportingUnsaved ? 'Saving...' : 'Save as PDF'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <p className="text-[#D4AC54] text-sm italic mb-6">
              Note: Today's activity logs will remain visible after saving previous days.
            </p>
            
            <div className="flex justify-center gap-4">
              <button
                onClick={() => {navigateTo(0)}}
                className="bg-[#D4AC54] text-white px-6 py-2 rounded text-sm font-bold hover:opacity-85 transition-opacity duration-500 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ActivityLog;