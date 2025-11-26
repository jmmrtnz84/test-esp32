import RJLogo from '../images/RJ-Logo.png'
import React, {useState, useEffect} from 'react'
import TableContent from '../components/TableData'; 
import LogoutButton from '../components/LogoutButton';
import { API_BASE_URL } from '../utils/config';
import TotalSalesSummary from '../components/Summary';
import ActivityLog from '../components/ActivityLog';
import LoadingAnimation from '../components/Loading';

function Home () {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [displayTime, setDisplayTime] = useState(new Date());
  const [showOptions, setShowOptions] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showActivityLog, setShowActivityLog] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayTime(new Date());
    }, 1000);

    return (() => clearInterval(timer));
  }, []);

  const today = new Date();

  const displayDateToday = today.toLocaleString("en-US", {
                              month : 'long', 
                              day : 'numeric', 
                              year : 'numeric'
                            });

  const displayTimeToday = displayTime.toLocaleTimeString("en-US", { hour12 : false });

  const fetchTables = async () => {
    try {
      console.log('Fetching tables...');
      const response = await fetch(`${API_BASE_URL}/api/tables`);
      if (response.ok) {
        const data = await response.json();
        console.log('Tables data received:', data);
        setTableData(data);
      } else {
        console.error('Failed to fetch tables:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const startSession = async (tableId) => {
    try {
      console.log('Starting session for table:', tableId);
      const response = await fetch(`${API_BASE_URL}/api/start-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ table_id: tableId }),
        credentials: 'include'
      });
      
      console.log('Start session response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Session started successfully:', result);
        await fetchTables();
      } else {
        const error = await response.json();
        console.error('Failed to start session:', error);
      }
    } catch (error) {
      console.error('Error starting session:', error);
    }
  };

  const endSession = async (tableId) => {
    try {
      console.log('Ending session for table:', tableId);
      console.log('Request payload:', { table_id: tableId });
      
      const response = await fetch(`${API_BASE_URL}/api/end-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ table_id: tableId }),
        credentials: 'include'
      });
      
      console.log('End session response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Session ended successfully:', result);
        await fetchTables();
      } else {
        const error = await response.json();
        console.error('Failed to end session:', response.status, error);
        alert(`Failed to end session: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error ending session:', error);
      alert(`Network error: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchTables();
    document.title = "Dashboard";
    
    const interval = setInterval(fetchTables, 1000); // Update every second
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-y-7 justify-center items-center min-h-screen bg-slate-800">
        <LoadingAnimation/>
        <h1 className='font-[sans-serif] text-[#F5F5F5] font-bold text-xl'>Loading, please wait.</h1>
      </div>
    );
  }

  return(
    <>
      <header className='mb-7'>
        <div className='flex justify-center items-center flex-col gap-y-6 sm:flex-row sm:justify-between pt-10 pb-3 px-15'>
          <div>
            <img src={RJLogo} className='inline-block w-25 me-2' alt="RJ Logo"/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div className='flex items-center gap-x-6'>

             <div className="relative">
              <div className={`font-[sans-serif] text-[#F5F5F5] transition-opacity duration-250 
                ${showOptions ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
                <p>{displayDateToday}</p>
                <p className='text-right'>{displayTimeToday}</p>
              </div>

              <div className={`absolute top-[8px] right-[5px] flex items-center justify-center gap-x-5 font-[sans-serif] transition-opacity duration-250
                ${showOptions ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <i 
                  className="fas fa-history text-[#D4AC54] text-[2em] transition-all duration-300 transform hover:scale-115 active:scale-95 cursor-pointer"
                  title="Activity Log"
                  onClick={() => setShowActivityLog(true)}
                />
                <i 
                  className="fa-solid fa-chart-simple text-[#D4AC54] text-[2em] transition-all duration-300 transform hover:scale-115 active:scale-95 cursor-pointer"
                  title="Summary"
                  onClick={() => setShowSummary(true)}
                />
                <LogoutButton 
                  className="cursor-pointer transition-all duration-300 transform hover:scale-115 active:scale-95 text-[#D4AC54] text-[2em]"
                  title="Logout" 
                />
              </div>
            </div>

            <div className={`w-[3px] h-12 ${
              showOptions ? 'bg-white' : 'bg-[#D4AC54]'
            }`}></div>

            <i 
              className="fa-solid fa-user text-[#D4AC54] text-[2em] cursor-pointer hover:scale-115 transition-transform duration-300"
              onClick={() => setShowOptions(prev => !prev)}
            />

          </div>
        </div>
      </header>

      <section className='flex justify-center'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-17 gap-x-30 mb-10'>
          {tableData.map((table) => (
            <TableContent
              key={table.id}
              tableID={table.id}
              name={table.name}
              time={table.session}
              status={table.status}
              onStartSession={startSession}
              onEndSession={endSession}
            />
          ))}
        </div>
      </section>

      <footer className="flex justify-end">
        {/* Change the version here, cuh :D */}
        <p className='pr-3 text-white opacity-40 text-[0.9em] font-[sans-serif]'>v1.0.0</p> {/*beta: v1.10.0-beta*/}
      </footer>
      
      {showSummary && (
        <TotalSalesSummary 
          tableData={tableData}
          setShowSummary={setShowSummary}
          setShowOptions={setShowOptions}
          tableID={tableData.map(t => t.id)}
        />
      )}

      {showActivityLog && (
        <ActivityLog
          setShowActivityLog={setShowActivityLog}
          setShowOptions={setShowOptions}
        />
      )}
    </>
  )
}

export default Home
