import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import { useState } from 'react';
import DailyTable from '../components/DailyRecord';
import WeeklyTable from '../components/WeeklyRecords';
import MonthlyTable from '../components/MonthlyRecords';

function SalesPage () {
   const { tableID } = useParams();
   const [viewTable, setViewTable] = useState('Daily');

   const handleTableChange = (salesTable) => {
    setViewTable(salesTable);
   }

   document.title = `Table ${tableID} Record`;

   return(
    <>
     <header className='mb-7 lg:mb-0'>
        <div className='flex justify-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15'>
          <div>
            <img src={RJLogo} className='inline-block w-25 me-2'/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div>
            <h1 className='text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl mt-8'>TABLE {tableID} RECORD</h1>
          </div>
        </div>
      </header>

      <section className="block xl:flex xl:justify-center xl:flex-col items-center h-auto xl:h-[calc(100vh-150px)]">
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
          {viewTable === 'Daily' && <DailyTable tableID={tableID} />}
          {viewTable === 'Weekly' && <WeeklyTable tableID={tableID} />}
          {viewTable === 'Monthly' && <MonthlyTable tableID={tableID} />}
        </div>
      </section>
    </>
   )
  }
  

export default SalesPage