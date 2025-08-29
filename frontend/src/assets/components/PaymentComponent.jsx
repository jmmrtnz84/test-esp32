import { useNavigate, Link } from 'react-router-dom';
import GCash from '../images/GCash.png'
import Maya from '../images/Maya.png'
import Cash from '../images/Cash.png'
import RJLogo from '../images/RJ-Logo.png'
import './Components.css'
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/config';

// QR Code component using a simple library approach
function QRCodeDisplay({ value, selectedMethod, size = 200 }) {
  const method = selectedMethod?.toLowerCase();
  return (
    <div className="flex flex-col items-center p-4">
      <div 
        className={`p-4 rounded-lg shadow-lg ${
                      method === 'gcash' ? 'bg-blue-500' :
                      method === 'maya' ? 'bg-[#2EB631]' :
                      'bg-white'
        }`}
        style={{ width: size + 70, height: size + 70 }}
      >
        <img 
          src={`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`}
          alt="QR Code"
          className="w-full h-full rounded-lg bg-white p-2"
        />
      </div>
      <p className="text-white text-sm mt-2 text-center">Scan to pay with your mobile device</p>
    </div>
  );
}

// Password verification modal
function PasswordModal({ isOpen, onClose, onVerify, loading }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/verify-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        onVerify();
        setPassword('');
      } else {
        const data = await response.json();
        setError(data.error || 'Invalid password');
      }
    } catch (error) {
      setError('Error verifying password');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-md bg-black/50 flex items-center justify-center z-50">
      <div className="bg-[#13394A] px-10 py-8 rounded-lg max-w-md w-full mx-4">

        <div className="flex justify-end">
          <i onClick={onClose} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
        </div>

        <div className='flex flex-col items-center gap-y-5'>    
          <img src={RJLogo} className='w-35 border-2 border-[#E0A02F] rounded-[50%] p-5'/>
          <p className="text-white mb-7 font-[sans-serif] text-[0.9em]">Kindly enter the password to record this payment.</p>
        </div>   

        <div className='flex gap-x-3 justify-center'>
          <div className='relative'>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full py-3 px-4 rounded bg-[#082137] text-white border border-[#E0A02F] focus:outline-none focus:border-[#D4AC54]"
              disabled={loading}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit(e)}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-white"
            >
              {showPassword ? <i className="fa-solid fa-eye text-[#D4AC54] text-[0.8em]"></i> : <i className="fa-solid fa-eye-slash text-[#D4AC54] text-[0.8em]"></i> }
            </span>
          </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-[#D4AC54] hover:opacity-85 transition-all duration-300 cursor-pointer text-white px-7 rounded font-bold disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
        </div>

        <p className="text-red-400 text-sm mt-2 font-[sans-serif] ms-5.5">{error}</p>

        <h1 className='uppercase font-[sans-serif] text-red-400 font-bold text-center mt-8'>Security Verification Required</h1>
      </div>
    </div>
  );
}

// FloatingWindowContent - styled like the old QRComponent
function FloatingWindowContent({ isOpen, show, selectedMethod, data, onClose, paymentData, tableID }) {
  const [paymentStatus, setPaymentStatus] = useState('pending');

  useEffect(() => {
    if (paymentStatus === 'confirmed') {
      const automaticClose = setTimeout(() => {
        onClose();
      }, 5000);

      // This stops the 'automaticClose' variable to stop counting.
      return () => clearTimeout(automaticClose);
    }
    // Payment status is on dependencies, to keep tracking its state, real-time.
    // There is no need to include "onClose" in dependencies, as its functionality never change.
    // It's function is only for closing the modal.
  }, [paymentStatus]); 
  
  useEffect(() => {
    if (!show || !paymentData) return;
    
    // Poll for payment status for digital payments
    if (selectedMethod !== 'cash') {
      const checkPaymentStatus = async () => {
        try {
          const response = await fetch(`${API_BASE_URL}/api/payment/${paymentData.payment_id}`);
          if (response.ok) {
            const data = await response.json();
            setPaymentStatus(data.status);
          }
        } catch (error) {
          console.error('Error checking payment status:', error);
        }
      };

      const interval = setInterval(checkPaymentStatus, 2000);
      return () => clearInterval(interval);
    }
  }, [show, paymentData, selectedMethod]);

  if (!show || !selectedMethod) return null;

  const getPaymentUrl = () => {
    const laptopIP = window.location.hostname;
    const port = '5173';
    return `http://${laptopIP}:${port}/mobile-payment/${paymentData.payment_id}`;
  };

  return (
    <>
      {show && (
        <>
          <div
            className="fixed top-1/2 left-1/2 bg-[#13394A] rounded-lg shadow-lg p-10 2xl:min-h-170 2xl:min-w-200 md:min-w-180 min-w-120 min-h-130 text-center z-20 transition-all duration-300 font-[sans-serif]"
            style={{
              transform: `translate(-50%, -50%) scale(${isOpen ? 1 : 0.9})`,
              opacity: isOpen ? 1 : 0,
              transition: "all 300ms ease"
            }}
          >
           <div className="flex justify-end">
            <i onClick={onClose} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
           </div>

            {data[selectedMethod] === data.gcash ? (
              <>
                <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
                  <h1 className="text-[#E0A02F] 2xl:text-4xl text-2xl mb-8">{data[selectedMethod].content}</h1>
                  
                  {/* Use dynamic QR code for GCash */}
                  {paymentData && (
                    <div className="mb-7">
                      <QRCodeDisplay 
                        value={getPaymentUrl()} 
                        size={150} 
                        selectedMethod={selectedMethod} 
                      />
                    </div>
                  )}

                  <div className='text-[0.9em] md:text-xl mb-8'>
                    <i className="relative fa-solid fa-qrcode inline-block text-white bg-blue-500 rounded-[7px] py-3 px-4 z-10"></i>
                    <p className='relative -ms-2.5 inline-block py-2 px-4 bg-white rounded-[7px] text-black'>
                      {paymentStatus === 'pending' ? 'Scan Me' : 
                       paymentStatus === 'confirmed' ? 'Payment Confirmed!' : 
                       'Scan Me'}
                    </p>
                  </div>

                  {/* Payment status indicator */}
                  <div>
                    {paymentStatus === 'pending' && (
                      <p className="text-yellow-400 text-sm">Waiting for payment confirmation...</p>
                    )}
                    {paymentStatus === 'confirmed' && (
                      <p className="text-green-400 text-sm">✅ Payment confirmed!</p>
                    )}
                    {paymentStatus === 'cancelled' && (
                      <p className="text-red-400 text-sm">❌ Payment cancelled</p>
                    )}
                  </div>
                </div>

                <div className='flex flex-col items-center justify-center mt-7'>
                  <p className='text-[#E0A02F] font-serif text-lg 2xl:text-3xl md:text-2xl'>Great Aim, Smooth Game. Thanks Again!</p>
                </div>
              </>
                
              ): data[selectedMethod] === data.maya ? (
                <>
                  <div className="font-[sans-serif] font-bold flex flex-col items-center justify-center">
                    <h1 className="text-[#E0A02F] 2xl:text-4xl text-2xl mb-8">{data[selectedMethod].content}</h1>
                    
                    {/* Use dynamic QR code for Maya */}
                    {paymentData && (
                      <div className="mb-7">
                        <QRCodeDisplay 
                          value={getPaymentUrl()} 
                          size={150} 
                          selectedMethod={selectedMethod} 
                        />
                      </div>
                    )}

                    <div className='text-[0.9em] md:text-xl mb-8'>
                      <i className="relative fa-solid fa-qrcode inline-block text-white bg-[#2EB631] rounded-[7px] py-3 px-4 z-10"></i>
                      <p className='relative -ms-2.5 inline-block py-2 px-4 bg-white rounded-[7px] text-black'>
                        {paymentStatus === 'pending' ? 'Scan Me' : 
                         paymentStatus === 'confirmed' ? 'Payment Confirmed!' : 
                         'Scan Me'}
                      </p>
                    </div>

                    {/* Payment status indicator */}
                    <div>
                      {paymentStatus === 'pending' && (
                        <p className="text-yellow-400 text-sm">Waiting for payment confirmation...</p>
                      )}
                      {paymentStatus === 'confirmed' && (
                        <p className="text-green-400 text-sm">✅ Payment confirmed!</p>
                      )}
                      {paymentStatus === 'cancelled' && (
                        <p className="text-red-400 text-sm">❌ Payment cancelled</p>
                      )}
                    </div>
                  </div>

                  <div className='flex flex-col items-center justify-center mt-7'>
                    <p className='text-[#E0A02F] font-serif text-lg 2xl:text-3xl md:text-2xl'>Great Aim, Smooth Game. Thanks Again!</p>
                  </div>
                </>
              ): null}
          </div>
        </>
    )}
    </>
  );
}

function PaymentContent({ tableID }) {
  const navigation = useNavigate();
  const [sessionData, setSessionData] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmedPaymentMethod, setConfirmedPaymentMethod] = useState(null);
  const [hasRestoredState, setHasRestoredState] = useState(false);

  // Responsible for handling the state of floating window
  const [isOpen, setIsOpen] = useState(false);
  const [floatingWindow, setFloatingWindow] = useState(false);

  // This object handles the data of payment method. 
  // Including the background color, image and content.
  const paymentMethodAppearance = {
    gcash : {
      bgColor: "#3285DA",
      content: `GCash Payment for Table ${tableID}`,
      img: GCash
    },

    maya : {
      bgColor: "#026B04",
      content: `Maya Payment for Table ${tableID}`,
      img: Maya
    },

    cash : {
      bgColor: "white",
      content: `Cash Payment for Table ${tableID}`,
      img: Cash
    },
  };

  useEffect(() => {
    console.log('PaymentContent mounted for table:', tableID);
    fetchSessionData();
    
    // Set up interval to refresh data
    const interval = setInterval(fetchSessionData, 2000);
    return () => clearInterval(interval);
  }, [tableID]);

  // SIMPLIFIED: Restore UI state when confirmed method is detected
  useEffect(() => {
    if (confirmedPaymentMethod && !hasRestoredState && !selectedMethod && sessionData) {
      console.log('Restoring UI state for confirmed method:', confirmedPaymentMethod);
      
      // Restore the selected method
      setSelectedMethod(confirmedPaymentMethod);
      
      // Create payment data by calling the backend (which will handle confirmed payments properly)
      createPaymentForMethod(confirmedPaymentMethod, true);
      
      setHasRestoredState(true);
    }
  }, [confirmedPaymentMethod, hasRestoredState, selectedMethod, sessionData]);

  // SIMPLIFIED: Single function to create payment for any method
  const createPaymentForMethod = async (method, isRestoration = false) => {
    try {
      console.log(`Creating payment for method: ${method}${isRestoration ? ' (restoration)' : ''}`);
      
      const response = await fetch(`${API_BASE_URL}/api/create-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          table_id: Number(tableID),
          payment_method: method,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Payment entry created:', data);
        setPaymentData(data);
        
        // Only show QR modal for new digital payments (not restorations or already confirmed)
        if (!isRestoration && method !== 'cash' && !data.already_confirmed) {
          setFloatingWindow(true);
          setTimeout(() => setIsOpen(true), 10);
        }
        
        return data;
      } else {
        const errorData = await response.json();
        console.error('Failed to create payment:', errorData);
        throw new Error(errorData.error || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  };

  const fetchSessionData = async () => {
    try {
      console.log('Fetching session data for table:', tableID);
      
      // First, get the table status
      const tablesResponse = await fetch(`${API_BASE_URL}/api/tables`);
      if (tablesResponse.ok) {
        const tables = await tablesResponse.json();
        console.log('All tables data:', tables);
        
        const table = tables.find(t => t.id === Number(tableID));
        console.log('Found table data:', table);
        
        if (table) {
          setSessionData(table);
          
          // Set confirmed payment method if it exists
          if (table.confirmed_payment_method) {
            setConfirmedPaymentMethod(table.confirmed_payment_method);
            console.log('Confirmed payment method:', table.confirmed_payment_method);
          }
          
          // If the table has an ended session, get detailed session data
          if (table.status === 'Done') {
            try {
              const sessionResponse = await fetch(`${API_BASE_URL}/api/session/${tableID}`);
              if (sessionResponse.ok) {
                const sessionDetails = await sessionResponse.json();
                console.log('Session details:', sessionDetails);
                
                // Also check confirmed method from session details
                if (sessionDetails.confirmed_payment_method) {
                  setConfirmedPaymentMethod(sessionDetails.confirmed_payment_method);
                }
                
                // Merge session details with table data
                setSessionData(prev => ({
                  ...prev,
                  sessionDetails: sessionDetails
                }));
              }
            } catch (sessionError) {
              console.log('Could not fetch session details, using calculated values');
            }
          }
          
          setError(null);
        } else {
          setError('Table not found');
        }
      } else {
        setError('Failed to fetch table data');
      }
    } catch (error) {
      console.error('Error fetching session data:', error);
      setError('Network error');
    }
  };

  const handleSelectedMethod = async (btnKey) => {
    console.log('Payment method selected:', btnKey);
    console.log("Pwede Pa")
    
    // Check if this method is restricted
    if (confirmedPaymentMethod && confirmedPaymentMethod !== btnKey && ['gcash', 'maya'].includes(confirmedPaymentMethod)) {
      alert(`Payment method already confirmed as ${confirmedPaymentMethod.toUpperCase()}. You cannot change to a different payment method.`);
      return;
    }

    if (confirmedPaymentMethod === selectedMethod) {
      setIsOpen(true)
      setFloatingWindow(true)
    }
    
    setSelectedMethod(btnKey);
    setLoading(true);

    try {
      await createPaymentForMethod(btnKey);
    } catch (error) {
      if (error.message && error.message.includes('already confirmed')) {
        alert(error.message);
      } else {
        alert(`Failed to create payment: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // This event handler is responsible for closing the floating window.
  const closeFloatingWindow = () => {
    setIsOpen(false);
    setTimeout(() => setFloatingWindow(false), 300)
  };

  const handleDoneButton = () => {
    // Check if payment is ready to be finalized
    const canFinalize = selectedMethod && paymentData && (
      selectedMethod === 'cash' || // Cash payments are always ready
      confirmedPaymentMethod === selectedMethod // Digital payment is confirmed
    );

    if (!canFinalize) {
      if (selectedMethod && selectedMethod !== 'cash') {
        alert('Please confirm the payment using your mobile device first.');
      } else if (!paymentData) {
        alert('Payment data not ready. Please try selecting the payment method again.');
      } else {
        alert('Please select a payment method first.');
      }
      return;
    }

    setShowPasswordModal(true);
  };

  const handlePasswordVerified = async () => {
    setShowPasswordModal(false);
    setLoading(true);

    try {
      // For cash payments, we need to confirm the payment first if it's still pending
      if (selectedMethod === 'cash' && paymentData) {
        // Check if payment needs to be confirmed first
        const paymentCheckResponse = await fetch(`${API_BASE_URL}/api/payment/${paymentData.payment_id}`);
        if (paymentCheckResponse.ok) {
          const paymentCheck = await paymentCheckResponse.json();
          
          if (paymentCheck.status === 'pending') {
            console.log('Confirming cash payment first...');
            const confirmResponse = await fetch(`${API_BASE_URL}/api/confirm-payment/${paymentData.payment_id}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ action: 'confirm' }),
            });

            if (!confirmResponse.ok) {
              const errorData = await confirmResponse.json();
              alert(`Failed to confirm cash payment: ${errorData.error || 'Unknown error'}`);
              setLoading(false);
              return;
            }
            
            console.log('Cash payment confirmed, proceeding to finalize...');
          }
        }
      }

      // Now finalize the payment
      const response = await fetch(`${API_BASE_URL}/api/finalize-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          payment_id: paymentData.payment_id,
        }),
      });

      if (response.ok) {
        console.log('Payment finalized successfully');
        // Navigate to sales page
        navigation(`/sales/${tableID}`);
      } else {
        const errorData = await response.json();
        console.error('Finalize payment error:', errorData);
        alert(`Failed to finalize payment: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error finalizing payment:', error);
      alert('Network error finalizing payment');
    } finally {
      setLoading(false);
    }
  };

  const isDoneButtonEnabled = () => {
    if (!selectedMethod || loading || !paymentData) return false;
    
    // For cash payments, always allow if selected and paymentData exists
    if (selectedMethod === 'cash') return true;
    
    // For digital payments, only allow if confirmed
    return confirmedPaymentMethod === selectedMethod;
  };

  // Show loading state
  if (!sessionData && !error) {
    return (
      <div className="text-white text-center">
        <div className="text-xl">Loading session data...</div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="text-center">
        <div className="text-red-400 text-xl mb-4">Error: {error}</div>
        <Link to="/home">
          <button className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer'>
            BACK TO HOME
          </button>
        </Link>
      </div>
    );
  }

  console.log('Current session data:', sessionData);
  console.log('Session status:', sessionData?.status);
  console.log('Confirmed payment method:', confirmedPaymentMethod);

  // Check if this table has a session that needs payment
  const hasEndedSession = sessionData && sessionData.status === 'Done';

  if (!hasEndedSession) {
    return (
      <>
        <div className='flex justify-center mb-5'>
          <div className='bg-[#13394A] text-center 2xl:pt-16 pt-13 2xl:h-145 2xl:w-200 md:w-180 w-120 h-120 rounded-[5px] '>
            <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl 2xl:text-4xl text-transform: uppercase font-bold mb-7'>Payment Summary</h1>
            <hr className='text-amber-500 border w-105 md:w-170 mx-auto'/>
            <div className='flex items-center justify-center 2xl:h-100 h-80'>
              <div className='text-center'>
                <p className='uppercase text-[#F5F5F580] font-[sans-serif] text-[1em] 2xl:text-[1.1em] mb-4'>
                  {sessionData?.status === 'Vacant' ? 'No Active Session' : 
                   sessionData?.status === 'In Session' ? 'Session Still Active' : 
                   'No Recorded Session'}
                </p>
                {sessionData?.status === 'In Session' && (
                  <p className='text-yellow-400 text-sm'>Please end the session first</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className='flex justify-center'>
          <Link to="/home">
            <button className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 hover:opacity-75 transition-opacity duration-500 cursor-pointer mb-15'>
              BACK
            </button>
          </Link>
        </div>
      </>
    );
  }

  // Extract session details - use backend data if available, otherwise calculate
  const getSessionDetails = () => {
    if (sessionData.sessionDetails) {
      return {
        total: sessionData.sessionDetails.total_amount,
        time: sessionData.sessionDetails.session_time,
        duration_minutes: sessionData.sessionDetails.duration_minutes
      };
    }
    
    // Otherwise calculate from session time string
    try {
      const timeMatch = sessionData.session.match(/(\d+):(\d+):(\d+)/);
      if (timeMatch) {
        const hours = parseInt(timeMatch[1]);
        const minutes = parseInt(timeMatch[2]);
        const totalMinutes = hours * 60 + minutes;
        
        // Calculate amount using same logic as backend
        const basePrice = 150.0;
        let totalAmount = basePrice;
        
        if (totalMinutes > 60) {
          const extraMinutes = totalMinutes - 60;
          const extraPeriods = Math.ceil(extraMinutes / 10);
          totalAmount = basePrice + (extraPeriods * 25.0);
        }
        
        return {
          total: totalAmount,
          time: sessionData.session,
          duration_minutes: totalMinutes
        };
      }
    } catch (error) {
      console.error('Error calculating session details:', error);
    }
    
    // Fallback
    return {
      total: 150.0,
      time: sessionData?.session || '0:00:00',
      duration_minutes: 0
    };
  };

  const sessionDetails = getSessionDetails();

  // Helper function to check if a payment method should be disabled
  const isPaymentMethodDisabled = (method) => {
    if (!confirmedPaymentMethod) return false;
    
    // If there's a confirmed digital payment method, disable other methods
    if (['gcash', 'maya'].includes(confirmedPaymentMethod) && confirmedPaymentMethod !== method) {
      return true;
    }
    
    return false;
  };

  return(
    <>
      <div className='flex justify-center mb-10 font-[sans-serif]'>
        <div className='bg-[#13394A] text-center 2xl:pt-16 pt-13 2xl:h-137 2xl:w-200 md:w-180 w-120 h-130 rounded-[5px] '>
          <h1 className='text-[#E0A02F] font-[sans-serif] text-3xl 2xl:text-4xl text-transform: uppercase font-bold mb-7'>Payment Summary</h1>
          <hr className='text-amber-500 border w-100 md:w-170 mx-auto'/>

          <div className='grid grid-cols-2 gap-x-10 md:gap-x-50 gap-y-4 font-bold text-[1.4em] mt-15 mb-15 font-[sans-serif]'>
            <p className='text-[#E0A02F]'>Total:</p>
            <p className='text-[#2EB631]'>₱ {sessionDetails.total.toFixed(2)}</p>
            <p className='text-[#E0A02F]'>Time:</p>
            <p className='text-[#FF0000]'>{sessionDetails.time}</p>
          </div>

          <hr className='text-amber-500 border w-100 md:w-170 mx-auto mb-7'/>
          <p className='flex justify-start text-[#E0A02F] ms-10 2xl:ms-20 2xl:text-[1.2em] text-[1.1em] mb-10'>Payment Method:</p>

          <div className="flex flex-row justify-center gap-3 md:gap-10">
            {Object.keys(paymentMethodAppearance).map((key) => {
              const isDisabled = isPaymentMethodDisabled(key);
              const isConfirmed = confirmedPaymentMethod === key;
              
              return (
                <div
                  key={key}
                  onClick={() => !isDisabled && !loading && handleSelectedMethod(key)}
                  className={`relative w-34 md:w-43 overflow-hidden rounded-[7px] transition-all duration-200 before:absolute before:bottom-0 before:left-0 before:right-0 before:top-0 before:m-auto before:h-0 before:w-0 before:rounded-sm before:duration-300 before:ease-out before:content-[''] before:bg-[var(--payment-method-bg)] hover:before:h-40 hover:before:w-43 hover:before:opacity-80  font-[sans-serif] font-bold ${
                    isDisabled
                      ? 'cursor-not-allowed opacity-30' 
                      : loading 
                        ? 'opacity-50 cursor-not-allowed' 
                        : 'cursor-pointer'
                  } ${
                    selectedMethod === key || isConfirmed ? "bg-[var(--payment-method-bg)]" : "border-3 border-[var(--payment-method-border)]"
                  }`}
                  style={{ "--payment-method-bg": paymentMethodAppearance[key].bgColor,
                          "--payment-method-border": paymentMethodAppearance[key].bgColor
                   }}
                >
                  <img
                    src={paymentMethodAppearance[key].img}
                    alt={key}
                    className="relative z-10 px-6 md:px-7"
                  />
                  {isConfirmed && (
                    <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                      ✓
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {isOpen && floatingWindow && selectedMethod !== 'cash' && (
        <div 
          className="fixed inset-0 backdrop-blur-md bg-black/20 transition-opacity duration-300 z-10"
          style={{ opacity: isOpen ? 1 : 0 }}
          onClick={closeFloatingWindow}
          />
      )}

      {selectedMethod !== 'cash' && (
        <FloatingWindowContent
          isOpen={isOpen}
          show={floatingWindow}
          selectedMethod={selectedMethod}
          data={paymentMethodAppearance}
          onClose={closeFloatingWindow}
          paymentData={paymentData}
          tableID={tableID}
        />
      )}

       <div className='flex flex-col md:flex-row justify-center items-center 2xl:gap-120 md:gap-111 mb-13 gap-5'>
        <Link to="/home">
          <button className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase'>
            Back
          </button>
        </Link>

        <button 
          onClick={handleDoneButton} 
          disabled={!isDoneButtonEnabled()}
          className='bg-[#D4AC54] 2xl:py-3 2xl:px-14 py-2.5 px-12 rounded-[5px] 2xl:text-[1em] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-500 cursor-pointer uppercase disabled:opacity-50 disabled:cursor-not-allowed'
        >
          Done
        </button>
       </div>

      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onVerify={handlePasswordVerified}
        loading={loading}
      />
    </>
  )
}

export default PaymentContent