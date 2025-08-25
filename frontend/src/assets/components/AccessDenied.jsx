import React from 'react';

const AccessDenied = ({ message = "Access denied. This device is not authorized to access this application." }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f2c39] to-[#1a4a5c] flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
        {/* Warning Icon */}
        <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
          <svg 
            className="w-8 h-8 text-red-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-1.732-.833-2.5 0L4.268 13.5c-.77.833.192 2.5 1.732 2.5z" 
            />
          </svg>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Access Restricted
        </h1>
        
        <p className="text-gray-600 mb-6 leading-relaxed">
          {message}
        </p>
        
        <div className="text-sm text-gray-500">
          If you believe this is an error, please contact the system administrator.
        </div>
        
        {/* Optional: Add a refresh button */}
        <button 
          onClick={() => window.location.reload()} 
          className="mt-6 px-4 py-2 bg-[#D4AC54] text-white rounded-lg hover:bg-[#c19b47] transition-colors"
        >
          Refresh Page
        </button>
      </div>
    </div>
  );
};

export default AccessDenied;