import React, { useState, useEffect } from 'react';
import MayaLogo from '../images/Maya.png'
import RJLogo from '../images/RJ-Logo.png'
import { API_BASE_URL } from '../utils/config';

// Mock payment method components that look like the real apps
function GCashPayment({ amount, onConfirm, onCancel }) {
  document.title = `GCash Payment Confirmation`;
  return (
    <div className="min-h-screen bg-white flex flex-col font-[Poppins]">
      {/* Header */}
      <div className="bg-blue-600 p-4 text-center">
        <img src={RJLogo} className='w-35 mb-5 mx-auto border-2 border-[#FFA500] rounded-[50%] p-5'/>
        <p className='uppercase text-white font-semibold text-xl mb-2'>RJ Billiards</p>
        <p className='text-[0.7em] text-gray-300'>(Payment Simulation)</p>
      </div>
      
      {/* Content */}
      <div className="flex-1 bg-gray-200">
        <p className='uppercase px-7 py-4 text-gray-600 text-[0.8em]'>Pay With</p>
          <div className="grid grid-cols-2 bg-white px-10 py-5 text-gray-600">
            <p>GCash</p>
            <p className="text-right">GCash Wallet</p>
          </div>

          <p className='uppercase px-7 py-4 text-gray-600 text-[0.8em]'>You are about to pay</p>
          <div className="grid grid-cols-2 bg-white px-10 py-5 gap-y-4 text-gray-600">
            <p>Amount Due</p>
            <p className="text-right">₱ {amount}</p>
            <p className='text-[0.8em]'>Discount</p>
            <p className="text-right text-[0.8em]">No Available Voucher</p>
          </div>
          <hr className='text-gray-400'/>
          <div className="mb-6 grid grid-cols-2 bg-white px-10 py-5">
            <p>Total Amount</p>
            <p className="text-gray-600 text-2xl font-semibold text-right">₱ {amount}</p>
          </div>
          
          <div className="space-y-4 bg-gray-200 p-5">
            <button
              onClick={onConfirm}
              className="w-full bg-blue-500 text-white py-3 rounded-4xl font-semibold text-lg hover:bg-blue-600 transition-colors"
            >
              Pay ₱{amount}
            </button>
            
            <button
              onClick={onCancel}
              className="w-full text-blue-500 py-3 rounded-lg font-semibold text-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
  );
}

function MayaPayment({ amount, onConfirm, onCancel }) {
  document.title = `Maya Payment Confirmation`;
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */} 
      <div className='mb-10'>
        <img className='w-40 mx-auto' src={MayaLogo} />
        <hr className='text-gray-300'/>
      </div>
      
      {/* Content */}
      <div className="flex-1 bg-white p-6 font-[Poppins]">
          <div className="text-center mb-10">
            <h2 className="text-xl font-semibold mb-8">Confirm Payment (Simulation)</h2>
            <p className='text-gray-600 text-[0.9em] mb-3'>RJ Billiards</p>
            <div className="text-4xl font-bold font-[sans-serif] mb-4">₱{amount}</div>
          </div>

          <div className="text-center bg-gray-100 grid grid-cols-2 p-6 gap-y-2 text-[0.9em]">
            <p className="text-left text-gray-600">Pay Using</p>
            <p className="text-right font-semibold">Maya Wallet</p>
            <p className="text-left text-gray-600">Credit Amount</p>
            <p className="text-right font-semibold">₱{amount}</p>
            <p className="text-left text-gray-600">Service Fee</p>
            <p className="text-right font-semibold">₱ 0.00</p>
          </div>

          <hr className='text-gray-300'/>

          <div className="text-center mb-6 bg-gray-100 grid grid-cols-2 p-5 gap-y-2">
            <p className="text-left">Total</p>
            <p className="text-right font-semibold">₱{amount}</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={onConfirm}
              className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-green-600 transition-colors"
            >
              Confirm
            </button>
            
            <button
              onClick={onCancel}
              className="w-full text-green-500 py-3 rounded-lg font-semibold text-lg hover:bg-green-600 transition-colors"
            >
              Cancel and Return
            </button>
          </div>
        </div>
      </div>
  );
}

function CashPayment({ amount, onConfirm, onCancel }) {
  return (
    <div className="min-h-screen bg-amber-500 flex flex-col">
      {/* Header */}
      <div className="bg-amber-600 p-4 text-center">
        <div className="text-white text-2xl font-bold mb-2">💵 Cash</div>
        <div className="text-white text-lg">Payment Confirmation</div>
        <div className="text-white text-sm">(Simulation)</div>
      </div>
      
      {/* Content */}
      <div className="flex-1 bg-gray-100 p-6">
        <div className="bg-white rounded-lg p-6 shadow-lg">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold mb-4">Cash Payment</h2>
            <div className="text-3xl font-bold mb-4">₱{amount}</div>
            <p className="text-gray-600">Please hand over the cash to the operator</p>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={onConfirm}
              className="w-full bg-amber-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-amber-600 transition-colors"
            >
              Confirm Payment Made
            </button>
            
            <button
              onClick={onCancel}
              className="w-full bg-gray-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MobilePaymentPage() {
  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  // Get payment ID from URL path
  const getPaymentId = () => {
    const path = window.location.pathname;
    const parts = path.split('/');
    return parts[parts.length - 1]; // Last part of the URL
  };

  useEffect(() => {
    fetchPaymentData();
  }, []);

  const fetchPaymentData = async () => {
    try {
      const paymentId = getPaymentId();
      const response = await fetch(`${API_BASE_URL}/api/payment/${paymentId}`);
      
      if (response.ok) {
        const data = await response.json();
        setPaymentData(data);
      } else {
        setResult({ type: 'error', message: 'Payment not found' });
      }
    } catch (error) {
      setResult({ type: 'error', message: 'Error loading payment' });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    setProcessing(true);
    
    try {
      const paymentId = getPaymentId();
      const response = await fetch(`${API_BASE_URL}/api/confirm-payment/${paymentId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });

      if (response.ok) {
        const data = await response.json();
        setResult({
          type: action === 'confirm' ? 'success' : 'cancelled',
          message: data.message
        });
      } else {
        setResult({ type: 'error', message: 'Failed to process payment' });
      }
    } catch (error) {
      setResult({ type: 'error', message: 'Network error' });
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = () => handleAction('confirm');
  const handleCancel = () => handleAction('cancel');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading payment...</div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
          {result.type === 'success' && (
            <>
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-2xl font-bold text-green-600 mb-4">Payment Confirmed!</h2>
              <p className="text-gray-600 mb-6">Your payment has been processed successfully.</p>
            </>
          )}
          
          {result.type === 'cancelled' && (
            <>
              <div className="text-6xl mb-4">❌</div>
              <h2 className="text-2xl font-bold text-red-600 mb-4">Payment Cancelled</h2>
              <p className="text-gray-600 mb-6">The payment has been cancelled.</p>
            </>
          )}
          
          {result.type === 'error' && (
            <>
              <div className="text-6xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
              <p className="text-gray-600 mb-6">{result.message}</p>
            </>
          )}
          
          <button
            onClick={() => window.close()}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Payment not found</div>
      </div>
    );
  }

  // Render the appropriate payment method interface
  const amount = `${paymentData.amount.toFixed(2)}`;
  
  if (processing) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center">
        <div className="text-white text-xl">Processing payment...</div>
      </div>
    );
  }

  switch (paymentData.payment_method) {
    case 'gcash':
      return <GCashPayment amount={amount} onConfirm={handleConfirm} onCancel={handleCancel} />;
    case 'maya':
      return <MayaPayment amount={amount} onConfirm={handleConfirm} onCancel={handleCancel} />;
    case 'cash':
      return <CashPayment amount={amount} onConfirm={handleConfirm} onCancel={handleCancel} />;
    default:
      return (
        <div className="min-h-screen bg-gray-800 flex items-center justify-center">
          <div className="text-white text-xl">Unknown payment method</div>
        </div>
      );
  }
}

export default MobilePaymentPage;