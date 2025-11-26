import './Components.css'
import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/config';
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable';
import RJLogo from '../images/RJ-Logo.png'
import LoadingAnimation from './Loading';
import PasswordModal from './PasswordModal';

function MonthlyTable({ tableID, handleCapsLockDown, handleCapsLockUp, isCapsLock, moreOptionsMonthly, setMoreOptionsMonthly }) {
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNoMonthlyRecords, setShowNoMonthlyRecords] = useState(false);
  const [showSaveMonthlyRecords, setShowSaveMonthlyRecords] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [currentMonthlyPage, setCurrentMonthlyPage] = useState(1);
  const [showActionMenu, setShowActionMenu] = useState(false);

  const monthlyRowsPerPage = 4;

  // Pagination calculations
  const totalMonthlyPages = Math.ceil(monthlyData.length / monthlyRowsPerPage);
  const indexOfLastRow = currentMonthlyPage * monthlyRowsPerPage;
  const indexOfFirstRow = indexOfLastRow - monthlyRowsPerPage;
  const monthlyCurrentRows = monthlyData.slice(indexOfFirstRow, indexOfLastRow);

  // Pagination handlers
  const goToNextPage = () => {
    if (currentMonthlyPage < totalMonthlyPages) {
      setCurrentMonthlyPage(prev => prev + 1);
    }
  };

  const goToPreviousPage = () => {
    if (currentMonthlyPage > 1) {
      setCurrentMonthlyPage(prev => prev - 1);
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentMonthlyPage(pageNumber);
  };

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

  const dateToday = new Date();

  const currentTime = dateToday.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
  
  const exportMonthlySalesToPDF = async () => {
    console.log("Ako ay Napindot")
    if (monthlyData.length === 0) {
      setShowNoMonthlyRecords(true);
      return;
    }

    const displayDate = dateToday.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })

    const docImage = RJLogo;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.addImage(docImage, 'PNG', 15, 20, 25, 25);
    doc.text(`RJ Billiards`, 45, 27);
    doc.text(`4th Floor KB Arizona Tower`, 45, 34);
    doc.text(`838 Padre Campa Street. Sampaloc, Manila`, 45, 41);

    doc.setLineWidth(0.5);
    doc.line(14, 50, 196, 50);

    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text(`Monthly Sales Report for Table ${tableID}`, 64, 67);

    doc.setLineWidth(0.5);
    doc.line(14, 81, 196, 81);

    const tableColumn = ["Month", "Total Sales"];
    const tableRows = monthlyData.map(record => [
      formatMonth(record.month),
      `P ${(record.total_sales || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`
    ]);

    const totalSales = calculateTotalSales();

    tableRows.push([
      'Total:',
      `P ${totalSales.toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}`,
      '',
      ''
    ]);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.text("Report Generated on: ", 16, 95);

    doc.setFont('helvetica', 'bolditalic');
    doc.text(`${displayDate}, ${currentTime}`, 55, 95);

    doc.setFont('helvetica', 'normal');
    
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 100,
      styles: { fontSize: 11.5, lineWidth: 0.3, lineColor: 'black' },
      headStyles: { fillColor: [212, 172, 84] },
      didParseCell: function(lastRow) {
        if (lastRow.row.index === tableRows.length - 1) {
          lastRow.cell.styles.fontStyle = 'bold';
          lastRow.cell.styles.fontSize = 14;
        }
      }
    });

    doc.save(`Monthly Sales for Table ${tableID} as of ${displayDate}.pdf`);
    try {
      await fetch(`${API_BASE_URL}/api/sales/${tableID}/export-monthly`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          export_type: 'PDF',
          record_count: monthlyData.length,
          total_sales: calculateTotalSales()
        })
      });
    } catch (error) {
      console.error('Failed to log monthly export:', error);
    }
  };

  const exportMonthlySalesToCSV = async () => {
    if (monthlyData.length === 0) {
      setShowNoMonthlyRecords(true);
      return;
    }

    const headers = ["Month, Total Sales"];
    
    const csvRows = [
      headers.join(","),
      ...monthlyData.map(record => [
        `\t${formatMonth(record.month)}`,
        `P ${(record.total_sales || 0).toFixed(2)}`
      ].join(","))
    ];

    const totalMonthlySales = calculateTotalSales();
    csvRows.push(`\nTotal:,P ${(totalMonthlySales || 0).toFixed(2)}`)

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");

    const todayDate = dateToday.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });

    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Monthly Sales for Table ${tableID} as of ${todayDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    try {
      await fetch(`${API_BASE_URL}/api/sales/${tableID}/export-monthly`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          export_type: 'CSV',
          record_count: monthlyData.length,
          total_sales: calculateTotalSales()
        })
      });
    } catch (error) {
      console.error('Failed to log monthly export:', error);
    }
  };

  const handleDeleteConfirm = () => {
    setShowDeleteConfirm(false);
    setShowPasswordModal(true);
  };

  const handlePasswordVerified = async () => {
    setDeleteLoading(true);
    
    try {
      const password = document.querySelector('input[type="password"]').value;
      
      const response = await fetch(`${API_BASE_URL}/api/hide-monthly-records/${tableID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        setShowPasswordModal(false);
        setShowDeleteSuccess(true);
        // Refresh data after hiding records
        await fetchSalesData();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to clear records');
      }
    } catch (error) {
      console.error('Error clearing records:', error);
      alert('Error clearing records');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-y-7 justify-center items-center min-h-screen bg-slate-800">
        <LoadingAnimation/>
        <h1 className='font-[sans-serif] text-[#F5F5F5] font-bold text-xl'>Loading monthly sales.</h1>
      </div>
    )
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
              {monthlyCurrentRows.length === 0 ? (
                <tr>
                  <td colSpan="2" className="py-8 text-gray-400">No records found</td>
                </tr>
              ) : (
                monthlyCurrentRows.map((record, index) => (
                  <tr key={index}>
                    <td className="py-6 rounded-tl-md rounded-bl-md border-2 border-[#D4AC54] border-r-0">
                      {formatMonth(record.month)}
                    </td>
                    <td className="py-6 rounded-tr-md rounded-br-md border-2 border-[#D4AC54] border-l-0">
                      ₱ {(record.total_sales || 0).toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
        {monthlyData.length > 0 && (
          <div className="flex justify-center items-center gap-3 mt-7 mb-10">
            {/* Previous Button */}
            <button
              onClick={goToPreviousPage}
              disabled={currentMonthlyPage === 1}
              className={`px-3 py-2 rounded-[50%] text-[0.9em] font-[sans-serif] font-bold transition-all duration-300 ${
                currentMonthlyPage === 1
                  ? 'bg-[#13394A] opacity-75 text-gray-300 cursor-not-allowed'
                  : 'bg-[#D4AC54] text-white hover:opacity-85 cursor-pointer'
              }`}
            >
              <i className="fa-solid fa-chevron-left"></i>
            </button>

            <div className="flex gap-2">
              {Array.from({ length: totalMonthlyPages }, (_, i) => i + 1)
                .filter(pageNum => {
                  // Always show 3 pages centered on the current page
                  const start = Math.max(1, currentMonthlyPage - 1);
                  const end = Math.min(totalMonthlyPages, start + 2);
                  return pageNum >= start && pageNum <= end;
                })
                .map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    className={`px-4.5 py-2 rounded-[50%] text-lg font-[sans-serif] font-bold transition-all duration-300 ${
                      currentMonthlyPage === pageNum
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
              disabled={currentMonthlyPage === totalMonthlyPages}
              className={`px-3 py-2 rounded-[50%] text-[0.9em] font-[sans-serif] font-bold transition-all duration-300 ${
                currentMonthlyPage === totalMonthlyPages
                  ? 'bg-[#13394A] opacity-75 text-gray-300 cursor-not-allowed'
                  : 'bg-[#D4AC54] text-white hover:opacity-85 cursor-pointer'
              }`}
            >
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        )}

      {/* Save Modal */}
      {showSaveMonthlyRecords && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowSaveMonthlyRecords(false)}
        >
          <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <i onClick={() => setShowSaveMonthlyRecords(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#D4AC54] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
            </div>
            <i className="fa-solid fa-floppy-disk text-[#D4AC54] text-[5em] mb-3"></i>
            <h1 className='mb-10 uppercase text-white font-bold'>Save Monthly Records</h1>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => { exportMonthlySalesToPDF(); setShowSaveMonthlyRecords(false); }}
                className="bg-[#D4AC54] text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
              >
                Save as PDF
              </button>
              <button
                onClick={() => {exportMonthlySalesToCSV(); setShowSaveMonthlyRecords(false)}}
                className="bg-[#D4AC54] px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer text-white"
              >
                Save as CSV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <i onClick={() => setShowDeleteConfirm(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#D4AC54] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
            </div>
            <i className="fa-solid fa-triangle-exclamation text-red-500 text-[5em] mb-3"></i>
            <h1 className='mb-4 uppercase text-white font-bold'>Clear Previous Months?</h1>
            <p className='text-white mb-8 text-sm'>This will hide all previous monthly records from display. The current month will remain visible.</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="bg-gray-500 text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="bg-red-600 px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer text-white"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Modal */}
      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onVerify={handlePasswordVerified}
        loading={deleteLoading}
        handleCapsLockDown={handleCapsLockDown} 
        handleCapsLockUp={handleCapsLockUp} 
        isCapsLock={isCapsLock}
      />

      {/* Delete Success Modal */}
      {showDeleteSuccess && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setShowDeleteSuccess(false)}
        >
          <div className="bg-[#13394A] px-10 py-13 rounded-3xl shadow-lg w-80 text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
          >
            <i className="fa-solid fa-circle-check text-[5em] mb-3" style={{ color: '#D4AC54' }}></i>
            <h1 className='mb-4 uppercase text-white font-bold'>Records Cleared</h1>
            <p className='text-white mb-8 text-sm'>Previous monthly records have been successfully cleared.</p>
            <button
              onClick={() => setShowDeleteSuccess(false)}
              className="bg-[#D4AC54] text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* No Records Found Modal */}
      {showNoMonthlyRecords && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center">
          <div className="bg-[#13394A] px-10 py-13 rounded-3xl shadow-lg w-80 text-center font-[sans-serif] border-4 border-[#D4AC54]">
            <i className="fa-solid fa-circle-info text-[#D4AC54] text-[5em] mb-3"></i>
            <h1 className='mb-8 uppercase text-white font-bold'>No Records Found</h1>
            <button
              onClick={() => setShowNoMonthlyRecords(false)}
              className="bg-[#007BFF] text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {moreOptionsMonthly && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setMoreOptionsMonthly(false)}
        >
          <div className="bg-[#082137] px-10 py-13 rounded-3xl shadow-lg w-lg text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex justify-end">
              <i onClick={() => setMoreOptionsMonthly(false)} className="fa-solid fa-xmark 2xl:text-3xl text-2xl mb-5 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
            </div>

            <h1 className='text-[1.5em] sm:text-[1.7em] font-bold text-[#FFA500] mb-7 text-center uppercase'>Table {tableID} Monthly Sales</h1>

            <div className='text-left bg-[#13394A] border-2 border-[#D4AC54] px-5 py-4 rounded-md mb-10'>
              <h2 className='text-white font-[sans-serif] text-[0.9em]'>Total Sales</h2>
              <h1 className='text-[#FFA500] font-bold text-2xl sm:text-4xl'>₱ {calculateTotalSales().toLocaleString('en-PH', {minimumFractionDigits : 2, maximumFractionDigits : 2})}</h1>
            </div>

            <div className='flex justify-center gap-x-5'>
              <button 
                className='block bg-[#E74C3C] px-5 sm:px-7 py-2 rounded-md cursor-pointer hover:opacity-85 transition-opacity duration-500 text-white'
                onClick={() => {exportMonthlySalesToPDF(); setMoreOptionsMonthly(false)}}
              >
                  Save as <i className="fa-solid fa-file-pdf text-lg sm:text-xl"/>
              </button>

              <button 
                className='block bg-[#27AE60] px-5 sm:px-7 py-2 rounded-md cursor-pointer hover:opacity-85 transition-opacity duration-500 text-white'
                onClick={() => {setMoreOptionsMonthly(false); exportMonthlySalesToCSV()}}
              >
                  Save as <i className="fa-solid fa-file-csv text-lg sm:text-xl"/>
              </button>

              <i 
                className="fa-solid fa-trash bg-red-500 pe-7.5 ps-4 py-3.5 rounded-[50%] text-white cursor-pointer hover:opacity-85 transition-opacity duration-500"
                onClick={() => {setShowDeleteConfirm(true); setMoreOptionsMonthly(false)}}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default MonthlyTable