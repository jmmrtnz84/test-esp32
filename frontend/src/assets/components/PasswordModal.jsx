import RJLogo from '../images/RJ-Logo.png'
import { API_BASE_URL } from '../utils/config';
import { useState } from 'react';


// Password verification modal
function PasswordModal({ isOpen, onClose, onVerify, loading, handleCapsLockDown, handleCapsLockUp, isCapsLock }) {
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
      <div className="bg-[#082137] px-10 py-8 rounded-lg max-w-md w-full mx-4 border-3 border-[#E0A02F]">

        <div className="flex justify-end">
          <i onClick={onClose} className="fa-solid fa-xmark 2xl:text-4xl text-3xl mb-3 text-[#E0A02F] hover:scale-120 transition-transform duration-300 cursor-pointer"></i>
        </div>

        <div className='flex flex-col items-center gap-y-5'>    
          <img src={RJLogo} className='w-35 border-2 border-[#E0A02F] rounded-[50%] p-5'/>
          <p className="text-white mb-7 font-[sans-serif] text-[0.9em]">Password required to authorize this action.</p>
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
              onKeyDown={handleCapsLockDown}
              onKeyUp={handleCapsLockUp}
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

        {isCapsLock && (
          <div className='text-red-400 text-center mt-5 text-[0.85em] font-[sans-serif] font-bold'>
            Caps Lock is ON.
          </div>
        )}

        <h1 className='uppercase font-[sans-serif] text-red-400 font-bold text-center mt-8'>Security Verification Required</h1>
      </div>
    </div>
  );
}

export default PasswordModal