import { Link, useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import { useState, useEffect } from 'react';
import DailyTable from '../components/DailyRecord';
import WeeklyTable from '../components/WeeklyRecords';
import MonthlyTable from '../components/MonthlyRecords';
import { API_BASE_URL } from '../utils/config';

function SalesPage({handleCapsLockDown, handleCapsLockUp, isCapsLock}) {
  const [tableNumber, setTableNumber] = useState([]);
  const [showTableNumber, setShowTableNumber] = useState(false);
  const [viewTable, setViewTable] = useState('Daily');
  const { tableId } = useParams(); // Use React Router's useParams
  const [moreOptionsDaily, setMoreOptionsDaily] = useState(false);
  const [moreOptionsWeekly, setMoreOptionsWeekly] = useState(false);
  const [moreOptionsMonthly, setMoreOptionsMonthly] = useState(false);
  
  // Debug logging
  console.log('tableId from useParams:', tableId);
  console.log('current pathname:', window.location.pathname);

  const fetchAllTables = async () => {
    try {
      console.log('Fetching tables...');
      const response = await fetch(`${API_BASE_URL}/api/tables`);
      if (response.ok) {
        const data = await response.json();
        console.log('Tables data received:', data);
        setTableNumber(data);
        console.log(`Table na to is: ${data.table_id}`)
      } else {
        console.error('Failed to fetch tables:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Fallback to extract from URL if useParams fails
  const getTableIdFromURL = () => {
    const path = window.location.pathname;
    const parts = path.split('/');
    return parts[parts.length - 1];
  };
  
  // Use tableId from useParams, or fall back to URL parsing
  const finalTableId = tableId || getTableIdFromURL();

  const handleTableChange = (salesTable) => {
    setViewTable(salesTable);
  };

  useEffect(() => {
    console.log('finalTableId:', finalTableId);
    document.title = `Table ${finalTableId} Record`;
    fetchAllTables()
  }, [finalTableId]);

  return (
    <>
     <header className='mb-15'>
        <div className='flex flex-col sm:flex-row items-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15 gap-y-10 sm:gap-y-0'>
          <Link to='/home'>
            <div>
              <i className="fa-solid fa-arrow-left cursor-pointer transition-all duration-300 transform hover:scale-130 active:scale-95 text-[#D4AC54] text-[1.3em] me-3"></i>
              <img src={RJLogo} className='inline-block w-25 me-2'/>
              <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
            </div>
          </Link>

           <div>
            <div
              className="text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl cursor-pointer relative h-10"
              onMouseLeave={() => setShowTableNumber(false)}
              onMouseEnter={() => setShowTableNumber(true)}
            >
              {/* Record Text */}
              <div
                className={`relative inset-0 transition-opacity duration-300 flex ${
                  showTableNumber ? 'opacity-0' : 'opacity-100'
                }`}
              >
                TABLE {finalTableId} RECORD <i className="fa-solid fa-chevron-down text-[0.5em] mt-2 ms-3"></i>
              </div>

              {/* Table List */}
              <div
                className={`absolute inset-0 transition-opacity duration-300 flex flex-col justify-center ${
                  showTableNumber ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className='flex justify-center'>
                  <p className='text-[0.5em] font-normal mb-2 text-[#F5F5F5]'>Switch to Table</p>
                </div>
                <div className='flex justify-center'>
                  {tableNumber.map((table) => (
                    <Link to={`/sales/${table.id}`} key={table.id}>
                      <div
                        className={`hover:bg-[#E0A02F] text-[0.6em] hover:rounded-sm hover:scale-115 transition-all hover:text-white duration-400 border-2 border-[#E0A02F] px-4 py-1.5 text-xl 
                          ${String(table.id) === finalTableId
                            ? 'bg-[#E0A02F] text-white'
                            : 'bg-none text-[#E0A02F]'}
                          ${table.id === 6
                            ? 'rounded-br-sm rounded-tr-sm'
                            : ''
                          }
                          ${table.id === 1
                            ? 'rounded-bl-sm rounded-tl-sm'
                            : ''
                          }`}
                      >
                        {table.id}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="block xl:flex xl:justify-center xl:flex-col">
        <div className='justify-center flex flex-col sm:flex-row items-center gap-y-4 sm:gap-y-0 gap-x-4 mb-3'>
          <button onClick={() => handleTableChange('Daily')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-33 2xl:w-35 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-ou hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer uppercase ${viewTable === 'Daily' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'}`}>
            <span className="relative z-10">Daily</span>
          </button>

          <button onClick={() => handleTableChange('Weekly')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-33 2xl:w-35 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer ${viewTable === 'Weekly' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'} uppercase`}><span className="relative z-10">Weekly</span>
          </button>

          <button onClick={() => handleTableChange('Monthly')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-33 2xl:w-35 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-ou hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer ${viewTable === 'Monthly' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'} uppercase`}>
            <span className="relative z-10">Monthly</span>
          </button>

          {viewTable === 'Daily' ? (
            <i 
              className="fa-solid fa-ellipsis cursor-pointer transition-all duration-300 transform hover:scale-130 active:scale-95 text-[#D4AC54] text-[2em] mt-2 ms-1"
              onClick={() => setMoreOptionsDaily(true)}
            />
          ) : (viewTable === 'Weekly'? ( 
              <i 
                className="fa-solid fa-ellipsis cursor-pointer transition-all duration-300 transform hover:scale-130 active:scale-95 text-[#D4AC54] text-[2em] mt-2 ms-1"
                onClick={() => setMoreOptionsWeekly(true)}
              />
          ) : (viewTable === 'Monthly' ? ( 
              <i 
                className="fa-solid fa-ellipsis cursor-pointer transition-all duration-300 transform hover:scale-130 active:scale-95 text-[#D4AC54] text-[2em] mt-2 ms-1"
                onClick={() => setMoreOptionsMonthly(true)}
              />
          ) : ''))}
          
        </div>

        <div>
          {viewTable === 'Daily' && 
            <DailyTable 
              tableID={finalTableId} 
              moreOptionsDaily={moreOptionsDaily} 
              setMoreOptionsDaily={setMoreOptionsDaily} 
            />
          }

          {viewTable === 'Weekly' && 
            <WeeklyTable 
              tableID={finalTableId} 
              handleCapsLockDown={handleCapsLockDown} 
              handleCapsLockUp={handleCapsLockUp} 
              isCapsLock={isCapsLock}
              moreOptionsWeekly={moreOptionsWeekly} 
              setMoreOptionsWeekly={setMoreOptionsWeekly}
            />
          }

          {viewTable === 'Monthly' && 
            <MonthlyTable 
              tableID={finalTableId} 
              handleCapsLockDown={handleCapsLockDown} 
              handleCapsLockUp={handleCapsLockUp} 
              isCapsLock={isCapsLock}
              moreOptionsMonthly={moreOptionsMonthly} 
              setMoreOptionsMonthly={setMoreOptionsMonthly}
            />
          }
        </div>
      </section>
    </>
   )
  }
  

export default SalesPage