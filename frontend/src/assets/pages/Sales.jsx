import { Link, useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import { useState, useEffect } from 'react';
import DailyTable from '../components/DailyRecord';
import WeeklyTable from '../components/WeeklyRecords';
import MonthlyTable from '../components/MonthlyRecords';

function SalesPage() {
  const [viewTable, setViewTable] = useState('Daily');
  const { tableId } = useParams(); // Use React Router's useParams
  
  // Debug logging
  console.log('tableId from useParams:', tableId);
  console.log('current pathname:', window.location.pathname);
  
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
  }, [finalTableId]);

  return (
    <>
     <header className='mb-10'>
        <div className='flex justify-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15'>
          <Link to='/home'>
            <div>
              <img src={RJLogo} className='inline-block w-25 me-2'/>
              <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
            </div>
          </Link>

            <div>
              <h1 className='text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl mt-8'>TABLE {finalTableId} RECORD</h1>
            </div>
          </div>
      </header>

      <section className="block xl:flex xl:justify-center xl:flex-col items-center min-h-[calc(100vh-250px)]">
        <div className='mb-10 flex justify-center items-center xl:justify-start flex-col xl:flex-row gap-5 xl:gap-3'>
          <button onClick={() => handleTableChange('Daily')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-39 2xl:w-43 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1.1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-ou hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer me-5 ${viewTable === 'Daily' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'}`}>
            <span className="relative z-10">DAILY</span>
          </button>

          <button onClick={() => handleTableChange('Weekly')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-39 2xl:w-43 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1.1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer me-5 ${viewTable === 'Weekly' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'}`}><span className="relative z-10">WEEKLY</span>
          </button>

          <button onClick={() => handleTableChange('Monthly')} className={`relative h-10.5 2xl:h-12 w-30 sm:w-39 2xl:w-43 overflow-hidden border bg-[#13394A] border-[#D4AC54] text-white rounded-[5px] 2xl:text-[1.1em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-ou hover:before:h-40 hover:before:w-43 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer me-5 ${viewTable === 'Monthly' ? 'bg-[#D4AC54] text-[#5E1F2B]': 'bg-[#13394A] text-white'}`}>
            <span className="relative z-10">MONTHLY</span>
          </button>
        </div>

        <div>
          {viewTable === 'Daily' && <DailyTable tableID={finalTableId} />}
          {viewTable === 'Weekly' && <WeeklyTable tableID={finalTableId} />}
          {viewTable === 'Monthly' && <MonthlyTable tableID={finalTableId} />}
        </div>
      </section>
    </>
   )
  }
  

export default SalesPage