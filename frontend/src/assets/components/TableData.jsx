import Table from '../images/DashboardTable.png'
import { useNavigate } from 'react-router-dom';
import StartBall from '../images/StartBall.png'
import EndBall from '../images/EndBall.png'
import DoneBall from '../images/DoneBall.png'
import DoneTable from '../images/DoneTable.png'
import SessionTable from '../images/SessionTable.png'

function TableContent({tableID, name, time, status, onStartSession, onEndSession}) {
  console.log(tableID)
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

  const imageStatus = {
    Vacant : StartBall,
    "In Session": EndBall,
    Done : DoneBall
  }

  const handleImageClick = () => {
  if (status === 'Vacant') {
    handleStartSession();
  } 
  else if (status === 'In Session') {
    handleEndSession();
  }
};

  return (
    <div className="flex items-center gap-4">
      <div className='relative w-110 sm:w-125 2xl:w-150 group' id={`${tableID}`}>
        <img 
          src={status === 'Vacant' ? Table :
               status === 'In Session' ? SessionTable :
               status === 'Done' ? DoneTable : Table
          } 
          className='object-cover w-full h-full'
        />
        <div className='absolute inset-0 flex flex-col items-center justify-center gap-3 sm:gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>
          <p className='text-white text-[1.1em] font-[sans-serif] font-bold'>{name}</p>
          <h1 className='text-3xl sm:text-[2.5em] text-white font-bold'>{time}</h1>
          <p className={`text-[1em] sm:text-[1.1em] font-bold font-[sans-serif] ${
            status === 'Done' ? 'text-[#4CAF50]' : 
            status === 'In Session' ? 'text-[#F44336]' : 
            status === 'Vacant' ? 'text-[#FFA500]' : 'text-[#4B4A4A]'
          }`}>{status}</p>
        </div>

        <div className='absolute inset-0 flex flex-row items-center justify-center gap-x-25 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
          <div>
            <p className='text-white text-[1.1em] font-[sans-serif] text-center font-bold mb-3'>{name}</p>
            <img
              src={imageStatus[status] || DoneBall}
              className={`w-25 mx-auto ${
                status !== 'Done' ? 'cursor-pointer hover:opacity-70 transition-all duration-500' : ' pointer-events-none'}`}
              onClick={handleImageClick}
            />
          </div>
          <div className='flex flex-col justify-center items-center gap-y-4'>
            <button onClick={salesPageNavigation} className="relative h-12 w-30 sm:w-39 overflow-hidden border-2 bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer">
              <span className="relative z-10">SALES</span>
            </button>

            <button onClick={paymentPageNavigation} className="relative h-12 w-30 sm:w-39 overflow-hidden border-2 bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer">
              <span className="relative z-10">PAYMENT</span>
            </button>

          </div>

        </div>
      </div>
    </div>
  )
}

export default TableContent