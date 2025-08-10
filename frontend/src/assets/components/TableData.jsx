import Table from '../images/DashboardTable.png'
// Same concept as 'Link'. However, it is used only if you want to navigate based on LOGIC.
// 'Link' on the other hand is the same as <a> element in HTML.
import { useNavigate } from 'react-router-dom';

function TableContent({tableID, name, time, status}) {

  const navigation = useNavigate();

  const salesPageNavigation = () => {
    navigation(`/sales/${tableID}`)
  }

  const paymentPageNavigation = () => {
    navigation(`/payment/${tableID}`)
  }

  return (
    <div className='relative w-90 sm:w-130 group' id={`${tableID}`}>
      <img src={Table} className='object-cover w-full h-full'/>

      <div className='absolute inset-0 flex flex-col items-center justify-center gap-2 sm:gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>
        <p className='text-white text-[0.8em] font-[sans-serif]'>{name}</p>
        <h1 className='text-2xl sm:text-4xl text-white font-bold'>{time}</h1>
        <p className={`text-[0.9em] sm:text-[1.1em] font-bold font-[sans-serif] ${status === 'Done' ? 'text-green-500' : status === 'In Session' ? 'text-yellow-400' : status === 'Vacant' ? 'text-red-400' : 'text-[#4B4A4A]'}`}>{status}</p>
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
  )
}
export default TableContent