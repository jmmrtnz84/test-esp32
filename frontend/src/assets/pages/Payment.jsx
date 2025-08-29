import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import { useState } from 'react';
import PaymentContent from '../components/PaymentComponent';
import { Link } from 'react-router-dom';

function PaymentPage () {
  const { tableID } = useParams();

  document.title = `Table ${tableID} Payment`;
  
  return(
    <>
      <header className='mb-7'>
        <div className='flex justify-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15'>
          <Link to='/home'>
            <div>
              <img src={RJLogo} className='inline-block w-25 me-2'/>
              <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
            </div>
          </Link>

          <div>
            <h1 className='text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl mt-8'>TABLE {tableID} PAYMENT</h1>
          </div>
        </div>
      </header>

      <div clasclassName='block xl:flex xl:justify-center xl:items-center h-auto xl:h-[calc(100vh-150px)] flex-col'>
        <PaymentContent tableID={tableID}/>
      </div>
    </>
  )
}

export default PaymentPage