import React, { useState, useEffect } from 'react';
import MayaLogo from '../images/Maya.png'
import RJLogo from '../images/RJ-Logo.png'
import { API_BASE_URL } from '../utils/config';

// Mock payment method components that look like the real apps
function GCashPayment({ amount, onConfirm, onCancel, isProcessing }) {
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
              disabled={isProcessing}
              className="w-full bg-blue-500 text-white py-3 rounded-4xl font-semibold text-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : `Pay ₱${amount}`}
            </button>
            
            <button
              onClick={onCancel}
              disabled={isProcessing}
              className="w-full text-blue-500 py-3 rounded-lg font-semibold text-lg disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
  );
}

function MayaPayment({ amount, onConfirm, onCancel, isProcessing }) {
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
              disabled={isProcessing}
              className="w-full bg-green-500 text-white py-3 rounded-lg font-semibold text-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Confirm'}
            </button>
            
            <button
              onClick={onCancel}
              disabled={isProcessing}
              className="w-full text-green-500 py-3 rounded-lg font-semibold text-lg hover:bg-green-50 transition-colors disabled:opacity-50"
            >
              Cancel and Return
            </button>
          </div>
        </div>
      </div>
  );
}

// Enhanced Success/Result component
function PaymentResult({ result }) {
  const getResultContent = () => {
    switch (result.type) {
      case 'success':
        return {
          emoji: '✅',
          title: 'Payment Confirmed!',
          titleColor: 'text-green-600',
          message: 'Your payment has been processed successfully. You may now disregard this page.',
          bgColor: 'bg-green-50'
        };
      case 'cancelled':
        return {
          emoji: '❌',
          title: 'Payment Cancelled',
          titleColor: 'text-red-600',
          message: 'The payment has been cancelled. You can try again or choose a different payment method.',
          bgColor: 'bg-red-50'
        };
      case 'error':
        return {
          emoji: '⚠️',
          title: 'Error',
          titleColor: 'text-red-600',
          message: result.message || 'An error occurred while processing the payment.',
          bgColor: 'bg-red-50'
        };
      default:
        return {
          emoji: '❓',
          title: 'Unknown Status',
          titleColor: 'text-gray-600',
          message: 'Something unexpected happened.',
          bgColor: 'bg-gray-50'
        };
    }
  };

  const content = getResultContent();

  return (
    <div className="min-h-screen bg-gray-800 flex items-center justify-center p-6">
      <div className={`bg-white rounded-lg p-8 max-w-md w-full text-center ${content.bgColor} border-2 ${
        result.type === 'success' ? 'border-green-200' : 
        result.type === 'cancelled' ? 'border-red-200' : 
        'border-red-200'
      }`}>
        <div className="text-6xl mb-4">{content.emoji}</div>
        <h2 className={`text-2xl font-bold ${content.titleColor} mb-4`}>{content.title}</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">{content.message}</p>
        
        <div className="space-y-3">
          <button
            onClick={() => window.close()}
            className="w-full bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Close Window
          </button>
          
          {result.type !== 'success' && (
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors font-semibold"
            >
              Try Again
            </button>
          )}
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
      console.log('Fetching payment data for ID:', paymentId);
      
      const response = await fetch(`${API_BASE_URL}/api/payment/${paymentId}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Payment data received:', data);
        setPaymentData(data);
        
        // Check if payment is already confirmed
        if (data.status === 'confirmed') {
          setResult({
            type: 'success',
            message: 'This payment has already been confirmed.'
          });
        } else if (data.status === 'cancelled') {
          setResult({
            type: 'cancelled',
            message: 'This payment was previously cancelled.'
          });
        }
      } else {
        setResult({ type: 'error', message: 'Payment not found' });
      }
    } catch (error) {
      console.error('Error fetching payment data:', error);
      setResult({ type: 'error', message: 'Error loading payment' });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action) => {
    if (processing) return; // Prevent double-clicks
    
    setProcessing(true);
    console.log(`Processing ${action} action for payment`);
    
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
        console.log(`Payment ${action} response:`, data);
        
        setResult({
          type: action === 'confirm' ? 'success' : 'cancelled',
          message: data.message
        });
        
        // Update document title based on result
        if (action === 'confirm') {
          document.title = 'Payment Confirmed - RJ Billiards';
        } else {
          document.title = 'Payment Cancelled - RJ Billiards';
        }
      } else {
        const errorData = await response.json();
        console.error('Payment action failed:', errorData);
        setResult({ 
          type: 'error', 
          message: errorData.error || 'Failed to process payment' 
        });
      }
    } catch (error) {
      console.error('Network error during payment action:', error);
      setResult({ 
        type: 'error', 
        message: 'Network error - please check your connection and try again' 
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirm = () => handleAction('confirm');
  const handleCancel = () => handleAction('cancel');

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <div className="text-white text-xl">Loading payment...</div>
        </div>
      </div>
    );
  }

  // Result state (success, cancelled, or error)
  if (result) {
    return <PaymentResult result={result} />;
  }

  // Payment not found
  if (!paymentData) {
    return (
      <div className="min-h-screen bg-gray-800 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">❓</div>
          <h2 className="text-2xl font-bold text-gray-600 mb-4">Payment Not Found</h2>
          <p className="text-gray-600 mb-6">The requested payment could not be found or has expired.</p>
          <button
            onClick={() => window.close()}
            className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // Render the appropriate payment method interface
  const amount = `${paymentData.amount.toFixed(2)}`;
  
  switch (paymentData.payment_method) {
    case 'gcash':
      return (
        <GCashPayment 
          amount={amount} 
          onConfirm={handleConfirm} 
          onCancel={handleCancel}
          isProcessing={processing}
        />
      );
    case 'maya':
      return (
        <MayaPayment 
          amount={amount} 
          onConfirm={handleConfirm} 
          onCancel={handleCancel}
          isProcessing={processing}
        />
      );
    default:
      return (
        <div className="min-h-screen bg-gray-800 flex items-center justify-center">
          <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
            <div className="text-6xl mb-4">❓</div>
            <h2 className="text-2xl font-bold text-gray-600 mb-4">Unknown Payment Method</h2>
            <p className="text-gray-600 mb-6">The payment method "{paymentData.payment_method}" is not recognized.</p>
            <button
              onClick={() => window.close()}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      );
  }
}

export default MobilePaymentPage;