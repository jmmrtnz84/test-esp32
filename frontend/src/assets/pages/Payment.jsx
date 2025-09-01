import { useParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png'
import { useState } from 'react';
import PaymentContent from '../components/PaymentComponent';
import { Link, useNavigate } from 'react-router-dom';

function PaymentPage () {
  const { tableID } = useParams();
  const navigation = useNavigate();
  const [sessionData, setSessionData] = useState(null);
  const [navigationModal, setNavigationModal] = useState(false);

  const navigateToHomepage = () => {
    if (sessionData?.status === 'Done'){
      setNavigationModal(true);
    }

    else{
      navigation(`/home`);
    }
  }

  document.title = `Table ${tableID} Payment`;
  
  return(
    <>
      <header className='mb-7'>
        <div className='flex justify-center gap-3 sm:gap-0 sm:justify-between pt-10 pb-3 px-15'>
          <div onClick={navigateToHomepage} className='cursor-pointer'>
            <img src={RJLogo} className='inline-block w-25 me-2'/>
            <p className='inline-block text-white text-xl font-[sans-serif]'>Billiards</p>
          </div>

          <div>
            <h1 className='text-[#E0A02F] font-[sans-serif] font-bold text-2xl sm:text-3xl mt-8'>TABLE {tableID} PAYMENT</h1>
          </div>
        </div>
      </header>

      <div clasclassName='block xl:flex xl:justify-center xl:items-center h-auto xl:h-[calc(100vh-150px)] flex-col'>
        <PaymentContent
          tableID={tableID}
          sessionData={sessionData}
          setSessionData={setSessionData}
          navigateToHomepage={navigateToHomepage}
        />
      </div>

      {navigationModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setNavigationModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-13 rounded-3xl shadow-lg w-110 text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-6 uppercase font-bold text-white'>Unsettled Payment Detected</h1>
               <p className='mb-7 text-white'>Exiting without completing the payment may result in <strong className='text-[#D4AC54] uppercase'>permanent</strong> loss of payment data.</p>

               <div className='flex justify-center gap-x-5'>
                  <button
                    onClick={() => setNavigationModal(false)}
                    className="bg-[#D4AC54] text-white px-11 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer font-bold"
                  >
                  Stay
                </button>

                <Link to='/home'>
                  <button
                      className="bg-red-500 text-white px-10 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer font-bold"
                    >
                    Leave
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
    </>
  )
}

export default PaymentPage