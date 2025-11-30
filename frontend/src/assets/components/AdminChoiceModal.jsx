import React from 'react';

const AdminChoiceModal = ({ onChoice }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-[#0f2c39] p-8 rounded-[10px] border-3 border-[#D4AC54] max-w-md w-full mx-4">
        <h2 className="text-[#F5F5F5] text-xl font-bold text-center mb-6 font-[sans-serif]">
          Admin Dashboard
        </h2>
        
        <p className="text-[#F5F5F5] text-center mb-8 font-[sans-serif] text-[0.9em]">
          Choose your action:
        </p>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={() => onChoice('home')}
            className="bg-[#D4AC54] py-3 px-6 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:opacity-75 transition-opacity duration-300 cursor-pointer"
          >
            Go to Home Page
          </button>
          
          <button
            onClick={() => onChoice('reset')}
            className="bg-[#4B4A4A] py-3 px-6 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:bg-[#5A5959] transition-colors duration-300 cursor-pointer"
          >
            Reset Password
          </button>

          <button
            onClick={() => onChoice('changeUsername')}
            className="bg-[#4B4A4A] py-3 px-6 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] hover:bg-[#5A5959] transition-colors duration-300 cursor-pointer"
          >
            Change Username
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminChoiceModal;