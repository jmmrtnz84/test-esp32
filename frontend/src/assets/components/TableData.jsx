import Table from '../images/DashboardTable.png'
import { API_BASE_URL } from '../utils/config';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import StartBall from '../images/StartBall.png'
import EndBall from '../images/EndBall.png'
import DoneBall from '../images/DoneBall.png'
import DoneTable from '../images/DoneTable.png'
import SessionTable from '../images/SessionTable.png'
import Switch from './ButtonState';

function TableContent({tableID, name, time, status, onStartSession, onEndSession}) {
  console.log(tableID)
  const navigation = useNavigate();
  const [priceData, setPriceData] = useState(null);
  const [error, setError] = useState(null);
  const [endModal, setEndModal] = useState(false);
  const [startModal, setStartModal] = useState(false);
  const [buttonState, setButtonState] = useState(false);
  const [buttonStateModal, setButtonStateModal] = useState(false);
  const [currentButtonState, setCurrentButtonState] = useState(false);

  useEffect(() => {
    // Only fetch price if session is active and done
    if (status === 'Vacant') {
      setPriceData(null);
      setError(null);
      return;
    }

    const fetchPrice = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/session/${tableID}/active-price`);
        console.log(`[Table ${tableID}] Response status:`, response.status);
        if (!response.ok) {
          throw new Error('Failed to fetch price');
        }
        const data = await response.json();
        setPriceData(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching price:', err);
        setError(err.message);
      }
    };

    fetchPrice();

    const interval = setInterval(fetchPrice, 5000);

    // Cleanup on unmount
    return () => clearInterval(interval);
  }, [tableID, status]);

  useEffect(() => {
    const fetchButtonState = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/table/${tableID}/button-state`);
        if (response.ok) {
          const data = await response.json();
          setCurrentButtonState(data.button_enabled);
          setButtonState(data.button_enabled);
        }
      } catch (error) {
        console.error(`Error fetching button state for table ${tableID}:`, error);
      }
    };

    fetchButtonState();
  }, [tableID]);

  const handleButtonStateConfirm = async (newState) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/table/${tableID}/button-state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ enabled: newState }),
      });

      if (response.ok) {
        const data = await response.json();
        setButtonState(data.button_enabled);
        setCurrentButtonState(data.button_enabled);
        console.log(`Button ${newState ? 'enabled' : 'disabled'} for table ${tableID}`);
      } else {
        console.error('Failed to update button state');
      }
    } catch (error) {
      console.error('Error updating button state:', error);
    }
  };

  const displayPrice = priceData?.total_amount?.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  console.log(`Table ${tableID} - Status: ${status} - Price Data:`, priceData);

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
      setStartModal(true);
    } 
    else if (status === 'In Session') {
      setEndModal(true);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className='relative w-110 sm:w-140 2xl:w-150 group' id={`${tableID}`}>
        <img 
          src={status === 'Vacant' ? Table :
               status === 'In Session' ? SessionTable :
               status === 'Done' ? DoneTable : Table
          } 
          className='object-cover w-full h-full'
        />
        <div className='absolute inset-0 flex flex-col items-center justify-center gap-3 sm:gap-5 opacity-100 group-hover:opacity-0 transition-opacity duration-300'>

          <div className='flex gap-x-2 font-[sans-serif] text-white text-[1.1em]'>
            <p className='font-bold'>
              {name}
            </p>

            <div className={`relative ${(status === 'In Session' || status === 'Done') ? "border-draw px-3" : ''}`}>
            
              <span>
                {(status === 'In Session' || status === 'Done') && displayPrice ? `₱ ${displayPrice}` : ""}
              </span>
            
              {(status === 'In Session' || status === 'Done') && (
                <span className={`absolute inset-0 border-2 rounded-lg border-draw ${
                                  status === 'In Session' ? 'border-[#F44336]' :
                                  status === 'Done' ? 'border-[#4CAF50]' : ''
                }`}></span>
              )}
            </div>
          </div>

          <h1 className='text-3xl sm:text-[2.5em] text-white font-bold'>{time}</h1>
          <p className={`text-[1em] sm:text-[1.1em] font-bold font-[sans-serif] ${
            status === 'Done' ? 'text-[#4CAF50]' : 
            status === 'In Session' ? 'text-[#F44336] animate-pulse' : 
            status === 'Vacant' ? 'text-[#FFA500]' : 'text-[#4B4A4A]'
          }`}>{status}</p>
        </div>

        <div className='absolute inset-0 flex flex-row items-center justify-center gap-x-25 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
          <div>
            <p className='text-white text-[0.8em] sm:text-[1.1em] font-[sans-serif] text-center font-bold mb-3'>{name}</p>
            <img
              src={imageStatus[status] || DoneBall}
              className={`w-15 sm:w-23 mx-auto mb-3 ${
                status !== 'Done' ? 'cursor-pointer hover:opacity-70 transition-all duration-500' : ' pointer-events-none'}`}
              onClick={handleImageClick}
            />

            <Switch
              buttonState={buttonState}
              setButtonStateModal={setButtonStateModal}
              tableID={tableID}
            />

          </div>
          <div className='flex flex-col justify-center items-center gap-y-4'>
            <button onClick={salesPageNavigation} className="relative h-12 w-30 sm:w-39 overflow-hidden border-2 bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer">
              <span className="relative z-10 flex items-center justify-center gap-2">
                <i className="fa-solid fa-chart-line text-sm"></i>
                SALES
              </span>
            </button>

            <button onClick={paymentPageNavigation} className="relative h-12 w-30 sm:w-39 overflow-hidden border-2 bg-[#18230F] border-[#D4AC54] text-white rounded-[5px] text-[0.9em] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:bg-[#D4AC54] before:duration-300 before:ease-out hover:before:h-40 hover:before:w-40 hover:before:opacity-80 font-[sans-serif] font-bold cursor-pointer">
              <span className="relative z-10 flex items-center justify-center gap-2">
                <i className="fa-solid fa-credit-card text-sm"></i>
                PAYMENT
              </span>
            </button>

          </div>

        </div>
      </div>

      {/* Start Session Modal */}
      {startModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setStartModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <i onClick={() => setStartModal(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
              </div>

              <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
              <p className="mb-8 text-white">Are you sure you want to start a session for <span className='font-bold text-[#D4AC54] uppercase'>{name}</span>?</p>
              <div className="flex justify-center gap-3 mb-7">
                <button
                  onClick={() => { setStartModal(false); handleStartSession(); }}
                  className="bg-[#4CAF50] font-bold text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Start
                </button>
              </div>
              <p className='text-[0.8em] italic text-white'><span className='text-[#D4AC54] font-bold'>Note:</span> Session will be active once confirmed.</p>
            </div>
          </div>
        )}

      {/* End Session Modal */}
      {endModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setEndModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <i onClick={() => setEndModal(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
              </div>

              <i className="fa-solid fa-triangle-exclamation text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
              <p className="mb-8 text-white">Are you sure you want to end this session? <span className='font-bold text-[#D4AC54] uppercase'>{name}</span> will be <span className='font-bold text-[#D4AC54] uppercase'>restricted</span> from further use.</p>
              <div className="flex justify-center gap-3 mb-7">
                <button
                  onClick={() => { setEndModal(false); handleEndSession(); }}
                  className="bg-[#F44336] font-bold text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  End
                </button>
              </div>
              <p className='text-[0.8em] italic text-white'><span className='text-[#D4AC54] font-bold'>Note:</span> Proceed to payment once this action is confirmed.</p>
            </div>
          </div>
        )}

        {buttonStateModal && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setButtonStateModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <i onClick={() => setButtonStateModal(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
              </div>

              <i className="fa-solid fa-gear text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
              <p className="mb-8 text-white">Are you sure you want to enable the button? <span className='font-bold text-[#D4AC54] uppercase'>{name}</span> button will be <span className='font-bold text-[#D4AC54] uppercase'> activated </span> and can initiate a session.</p>
              <div className="flex justify-center gap-3 mb-7">
                <button
                  onClick={() => { handleButtonStateConfirm(true); setButtonStateModal(false) }}
                  className="bg-[#4CAF50] font-bold text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Enable
                </button>
              </div>
              <p className='text-[0.8em] italic text-white'><span className='text-[#D4AC54] font-bold'>Note:</span> Players can initiate their own session.</p>
            </div>
          </div>
        )}

        {(buttonStateModal && buttonState) && (
          <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/20 flex items-center justify-center"
          onClick={() => setButtonStateModal(false)}
          >
            <div className="bg-[#13394A] px-10 py-12 rounded-3xl shadow-lg max-w-md text-center font-[sans-serif] border-4 border-[#D4AC54]"
            onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end">
                <i onClick={() => setButtonStateModal(false)} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
              </div>

              <i className="fa-solid fa-gear text-[#D4AC54] text-[5em] mb-3"></i>
              <h1 className='mb-5 text-white uppercase font-bold'>Confirm Action</h1>
              <p className="mb-8 text-white">Are you sure you want to disable the button? <span className='font-bold text-[#D4AC54] uppercase'>{name}</span> button will <span className='font-bold text-[#D4AC54] uppercase'>no longer</span> be able to initiate a session.</p>
              <div className="flex justify-center gap-3 mb-7">
                <button
                  onClick={() => { handleButtonStateConfirm(false); setButtonStateModal(false) }}
                  className="bg-[#F44336] font-bold text-white px-9 py-2.5 rounded-3xl hover:opacity-85 transition-opacity duration-500 cursor-pointer"
                >
                  Disable
                </button>
              </div>
              <p className='text-[0.8em] italic text-white'><span className='text-[#D4AC54] font-bold'>Note:</span> Players are unable to start their own sessions.</p>
            </div>
          </div>
        )}
    </div>
  )
}

export default TableContent