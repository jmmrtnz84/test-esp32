import React, { useState, useEffect } from 'react';
import RJLogo from '../images/RJ-Logo.png'
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/auth';

const LogoutButton = ({ className = '' }) => {
  const navigate = useNavigate();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleLogoutClick = () => {
    setShowConfirmation(true);
    setTimeout(() => setIsAnimating(true), 10); // Small delay to trigger animation
  };

  const handleConfirmLogout = async () => {
    try {
      await authAPI.logout();
      localStorage.removeItem('user');
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      localStorage.removeItem('user');
      navigate('/', { replace: true });
    }
  };

  const handleCancelLogout = () => {
    setIsAnimating(false);
    setTimeout(() => setShowConfirmation(false), 200); // Wait for animation to complete
  };

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showConfirmation) {
        handleCancelLogout();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showConfirmation]);

  return (
    <>
      <button
        onClick={handleLogoutClick}
        className="px-1 py-3 text-[#D4AC54] text-[2em] transition-all duration-150 transform hover:scale-105 active:scale-95 font-medium shadow-lg cursor-pointer"
      >
        <i className="fa-solid fa-arrow-right-from-bracket mr-2"></i>
      </button>

      {showConfirmation && (
        <div className={`fixed inset-0 flex items-center justify-center z-50 transition-all duration-200 ${
          isAnimating ? 'backdrop-blur-md bg-[#06141C] bg-opacity-40' : 'backdrop-blur-none bg-[#06141C] bg-opacity-0'
        }`}>
          <div className={`bg-gradient-to-br from-[#0F2C39] to-[#06141C] rounded-xl p-8 max-w-md mx-4 shadow-2xl border border-[#486A79] transform transition-all duration-200 ${
            isAnimating ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
          }`}>
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-[#486A79] bg-opacity-30 rounded-full flex items-center justify-center animate-pulse border border-[#D4AC54] p-3">
                <img 
                  src={RJLogo} 
                  alt="Logout" 
                  className="w-full h-full object-contain"
                  
                />
              </div>
            </div>
            
            {/* Content */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-2">
                Log out of RJ Billiards?
              </h3>
              <p className="text-[#486A79] mb-5 leading-relaxed">
                Are you sure you want to log out?
              </p>
            </div>
            
            {/* Buttons */}
            <div className="flex justify-center space-x-4">
              <button
                onClick={handleCancelLogout}
                className="px-6 py-3 text-[#486A79] bg-transparent border border-[#486A79] rounded-lg hover:bg-[#486A79] hover:bg-opacity-20 hover:text-white transition-all duration-150 transform hover:scale-105 active:scale-95 font-medium cursor-pointer"
              >
                Stay Logged In
              </button>
              <button
                onClick={handleConfirmLogout}
                className="px-6 py-3 text-[#06141C] bg-[#D4AC54] rounded-lg hover:bg-[#D4AC54] hover:bg-opacity-90 transition-all duration-150 transform hover:scale-105 active:scale-95 font-medium shadow-lg cursor-pointer"
              >
                <i className="fa-solid fa-sign-out-alt mr-2"></i>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LogoutButton;