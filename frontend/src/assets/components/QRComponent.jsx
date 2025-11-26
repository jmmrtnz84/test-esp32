import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { API_BASE_URL } from '../utils/config';

// QR Code component using a simple library approach
function QRCodeDisplay({ value, selectedMethod, size = 200 }) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const generateQR = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const options = {
          width: size,
          margin: 1,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          },
          errorCorrectionLevel: 'M'
        };
        
        const url = await QRCode.toDataURL(value, options);
        setQrDataUrl(url);
      } catch (err) {
        console.error('Error generating QR code:', err);
        setError('Failed to generate QR code');
      } finally {
        setLoading(false);
      }
    };

    if (value) {
      generateQR();
    }
  }, [value, size]);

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
        {loading ? (
          <div className="w-full h-full flex items-center justify-center bg-white rounded-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : error ? (
          <div className="w-full h-full flex items-center justify-center bg-white rounded-lg">
            <p className="text-red-500 text-sm text-center">Error loading QR</p>
          </div>
        ) : (
          <img 
            src={qrDataUrl}
            alt="QR Code"
            className="w-full h-full rounded-lg bg-white p-2"
          />
        )}
      </div>
      <p className="text-white text-sm mt-2 text-center">Scan to pay with your mobile device</p>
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
    const serverHost = window.location.hostname;
    const port = '5173';
    return `http://${serverHost}:${port}/mobile-payment/${paymentData.payment_id}`;
  };

  return (
    <>
      {show && (
        <>
          <div
            className="fixed top-1/2 left-1/2 bg-[#082137] rounded-lg shadow-lg p-10 2xl:min-w-200 md:min-w-180 min-w-120 max-h-[100vh] text-center z-20 transition-all duration-300 font-[sans-serif] overflow-y-auto CustomScroll border-3 border-[#E0A02F]"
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
                    <i className="relative fa-solid fa-qrcode inline-block text-white bg-blue-500 rounded-[7px] py-3 px-4 pr-8 z-10"></i>
                    <p className='relative -ms-2.5 inline-block pt-[8.4px] pb-[7.4px] px-7 bg-white rounded-[7px] text-black'>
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
                      <i className="relative fa-solid fa-qrcode inline-block text-white bg-[#2EB631] rounded-[7px] py-3 px-4 pr-8 z-10"></i>
                      <p className='relative -ms-2.5 inline-block pt-[8.4px] pb-[7.4px] px-7 bg-white rounded-[7px] text-black'>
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

export default FloatingWindowContent