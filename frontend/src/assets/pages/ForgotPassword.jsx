import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png';
import LoginWallpaper from '../images/LoginWallpaper.png';
import { API_ENDPOINT } from '../utils/config';

function ForgotPassword({handleCapsLockDown, handleCapsLockUp, isCapsLock}) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isAdmin = searchParams.get('admin') === 'true';
  
  const [step, setStep] = useState(1); // 1: username, 2: security question, 3: new password
  const [formData, setFormData] = useState({
    username: '',
    securityAnswer: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    document.title = "Reset Password - SARGO";
    
    // If admin is resetting, skip to step 3 with username pre-filled
    if (isAdmin) {
      setStep(3);
      setFormData(prev => ({ ...prev, username: 'sargocsp' })); // Default to user account
    }
  }, [isAdmin]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleUsernameSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username.trim()) {
      setError('Please enter your username');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_ENDPOINT}/get-security-question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: formData.username }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.security_question) {
          setSecurityQuestion(data.security_question);
          setStep(2);
        } else {
          setError('This account does not have a security question set up. Please contact administrator.');
        }
      } else {
        setError(data.error || 'Username not found');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSecurityAnswerSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.securityAnswer.trim()) {
      setError('Please enter your security answer');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_ENDPOINT}/verify-security-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          username: formData.username,
          security_answer: formData.securityAnswer 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setStep(3);
      } else {
        setError(data.error || 'Incorrect security answer');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    
    if (!formData.newPassword || !formData.confirmPassword) {
      setError('Please fill in all password fields');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_ENDPOINT}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ 
          username: formData.username,
          new_password: formData.newPassword,
          is_admin_reset: isAdmin
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Password reset successfully!');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError(data.error || 'Failed to reset password');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <form onSubmit={handleUsernameSubmit}>
      <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>
        Enter your username to reset password
      </p>
      
      <input 
        type="text"
        name="username"
        placeholder='Username' 
        value={formData.username}
        onChange={handleInputChange}
        className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
        disabled={loading}
        onKeyDown={handleCapsLockDown}
        onKeyUp={handleCapsLockUp}
      />

      {isCapsLock && (
        <div className='text-red-400 text-center mt-5 text-[0.85em] font-[sans-serif] font-bold'>
          Caps Lock is ON.
        </div>
      )}

      <div className='flex justify-center'>
        <button 
          type="submit"
          disabled={loading}
          className={`bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-5 transition-opacity duration-500 cursor-pointer ${
            loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-75'
          }`}
        >
          {loading ? 'CHECKING...' : 'CONTINUE'}
        </button>
      </div>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleSecurityAnswerSubmit}>
      <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>
        Security Question:
      </p>
      
      <div className='bg-[#4B4A4A99] text-white p-3 rounded-[4px] w-70 mb-4 text-center font-[sans-serif] text-[0.9em]'>
        {securityQuestion}
      </div>
      
      <input 
        type="text"
        name="securityAnswer"
        placeholder='Your answer' 
        value={formData.securityAnswer}
        onChange={handleInputChange}
        className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
        disabled={loading}
        onKeyDown={handleCapsLockDown}
        onKeyUp={handleCapsLockUp}
      />

      {isCapsLock && (
        <div className='text-red-400 text-center mt-5 text-[0.85em] font-[sans-serif] font-bold'>
          Caps Lock is ON.
        </div>
      )}

      <div className='flex justify-center'>
        <button 
          type="submit"
          disabled={loading}
          className={`bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-7 transition-opacity duration-500 cursor-pointer ${
            loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-75'
          }`}
        >
          {loading ? 'VERIFYING...' : 'VERIFY'}
        </button>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <form onSubmit={handlePasswordReset}>
      <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>
        {isAdmin ? `Reset password for: ${formData.username}` : 'Enter your new password'}
      </p>
      
      {isAdmin && (
        <select 
          name="username"
          value={formData.username}
          onChange={handleInputChange}
          className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
          disabled={loading}
        >
          <option value="sargocsp">sargocsp (User Account)</option>
        </select>
      )}
      
      <div className='relative w-70'>
        <input 
          type={showPassword ? "text" : "password"}
          name="newPassword"
          placeholder='New Password' 
          value={formData.newPassword}
          onChange={handleInputChange}
          className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
          disabled={loading}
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
      
      
      <div className='relative w-70'>
         <input 
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder='Confirm New Password' 
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
            disabled={loading}
            onKeyDown={handleCapsLockDown}
            onKeyUp={handleCapsLockUp}
          />

         <span
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-white"
          >
            {showConfirmPassword ? <i className="fa-solid fa-eye text-[#D4AC54] text-[0.8em]"></i> : <i className="fa-solid fa-eye-slash text-[#D4AC54] text-[0.8em]"></i> }
          </span>
      </div>

      {isCapsLock && (
        <div className='text-red-400 text-center mt-5 text-[0.85em] font-[sans-serif] font-bold'>
          Caps Lock is ON.
        </div>
      )}

      <div className='flex justify-center'>
        <button 
          type="submit"
          disabled={loading}
          className={`bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-7 transition-opacity duration-500 cursor-pointer ${
            loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-75'
          }`}
        >
          {loading ? 'RESETTING...' : 'RESET PASSWORD'}
        </button>
      </div>
    </form>
  );

  return (
    <>
      <div className="h-screen w-full bg-cover bg-center" style={{ backgroundImage: `url(${LoginWallpaper})` }}>
        <div className='flex justify-center items-center h-screen'>
          <div className='bg-[#0f2c39] p-10 md:p-15 rounded-[10px] border-3 border-[#D4AC54]'>
            <img className='w-30 md:w-40 m-auto' src={RJLogo} alt="RJ Logo" />
            
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}

            {error && (
              <div className='text-red-400 text-center mt-3 text-[0.85em]'>
                {error}
              </div>
            )}

            {success && (
              <div className='text-green-400 text-center mt-3 text-[0.85em]'>
                {success}
              </div>
            )}

            {/* Back to Login Link */}
            <div className='flex justify-center mt-4'>
              <Link 
                to="/" 
                className='text-[#D4AC54] text-[0.85em] hover:underline font-[sans-serif] transition-all duration-300'
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ForgotPassword;