import Table from '../images/DashboardTable.png'
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/config';

function TableContent({tableID, name, time, status, onStartSession, onEndSession}) {
  const navigation = useNavigate();

  const salesPageNavigation = () => {
    navigation(`/sales/${tableID}`)
  }

  const paymentPageNavigation = () => {
    navigation(`/payment/${tableID}`)
  }

  const handleStartSession = async () => {
    await onStartSession(tableID);
  };

  const handleEndSession = async () => {
    await onEndSession(tableID);
  };

  return (
    <div className="flex items-center gap-4">
      <div className='relative w-90 sm:w-130 group' id={`${tableID}`}>
        <img src={Table} className='object-cover w-full h-full'/>

        <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>
          <p className='text-white text-[0.8em] font-[sans-serif]'>{name}</p>
          <h1 className='text-2xl sm:text-4xl text-white font-bold'>{time}</h1>
          <p className={`text-[0.9em] sm:text-[1.1em] font-bold font-[sans-serif] ${
            status === 'Done' ? 'text-[#4CAF50]' : 
            status === 'In Session' ? 'text-[#F44336]' : 
            status === 'Vacant' ? 'text-[#FFA500]' : 'text-[#4B4A4A]'
          }`}>{status}</p>
        </div>

        <div className='absolute inset-0 flex flex-col items-center justify-center gap-3 sm:gap-7 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
          <p className='text-white text-[0.9em] font-[sans-serif] font-bold'>{name}</p>
          <div>
            <button onClick={salesPageNavigation} className="relative h-10.5 w-30 sm:w-39 overflow-hidden border bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer me-5">
              <span className="relative z-10">SALES</span>
            </button>

            <button onClick={paymentPageNavigation} className="relative h-10.5 w-30 sm:w-39 overflow-hidden border bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer">
              <span className="relative z-10">PAYMENT</span>
            </button>
          </div>
        </div>
      </div>

      {/* Session Control Buttons */}
      <div className="flex flex-col gap-3">
        {status === 'Vacant' && (
          <button
            onClick={handleStartSession}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold transition-colors duration-200 min-w-20"
          >
            START
          </button>
        )}
        
        {status === 'In Session' && (
          <button
            onClick={handleEndSession}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold transition-colors duration-200 min-w-20"
          >
            END
          </button>
        )}
        
        {status === 'Done' && (
          <div className="text-green-400 font-bold text-center px-4 py-2 bg-green-900 rounded-lg min-w-20">
            READY
          </div>
        )}
      </div>
    </div>
  )
}

export default TableContent