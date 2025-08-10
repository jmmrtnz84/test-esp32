import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import GCashComponent from '../components/GCashContent';
import MayaComponent from '../components/MayaComponent';

function PaymentMethod () {
  const {tableID, method} = useParams();

  return (
    <>
      <header className='mb-7'>
        <div className='flex justify-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15'>
          <div>
            <img src={RJLogo} className='inline-block w-25 me-2'/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div>
            <h1 className='text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl mt-8'>TABLE {tableID} PAYMENT</h1>
          </div>
        </div>
      </header>

      <div>
        {method === "GCash" && <GCashComponent tableID={tableID}/>}
        {method === "Maya" && <MayaComponent tableID={tableID}/>}
      </div>
    </>
  )
}

export default PaymentMethod