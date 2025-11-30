import React, { useState, useEffect } from 'react'
import RJLogo from '../images/RJ-Logo.png'
import { Link, useNavigate } from 'react-router-dom';
import LoginWallpaper from '../images/LoginWallpaper.png'
import AdminChoiceModal from '../components/AdminChoiceModal';
import { API_ENDPOINT } from '../utils/config';

function Login({handleCapsLockDown, handleCapsLockUp, isCapsLock}) {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "SARGO";
    // Check if user is already authenticated
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch(`${API_ENDPOINT}/check-auth`, {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.authenticated) {
        if (data.user.role === 'admin') {
          setShowAdminModal(true);
        } else {
          navigate('/home');
        }
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    }
  };

  const handleInputChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!credentials.username || !credentials.password) {
      setError('Please enter both username and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
     const response = await fetch(`${API_ENDPOINT}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok) {
        console.log('Login successful:', data);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // Check if admin user
        if (data.user.role === 'admin') {
          setShowAdminModal(true);
        } else {
          navigate('/home');
        }
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  const handleAdminChoice = (choice) => {
    setShowAdminModal(false);
    if (choice === 'home') {
      navigate('/home');
    } else if (choice === 'reset') {
      navigate('/forgot-password?admin=true');
    } else if (choice === 'changeUsername') {
      navigate('/change-username');
    }
  };

  return (
    <>
      <div className="h-screen w-full bg-cover bg-center" style={{ backgroundImage: `url(${LoginWallpaper})` }}>
        <div className='flex justify-center items-center h-screen'>
          <div className='bg-[#0f2c39] p-10 md:p-15 rounded-[10px] border-3 border-[#D4AC54]'>
            <img className='w-30 md:w-40 m-auto' src={RJLogo} alt="RJ Logo" />
            <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>AUTHORIZED PERSONNEL ONLY</p>
            
            <form onSubmit={handleSubmit}>
              <input 
                type="text"
                name="username"
                placeholder='Username' 
                value={credentials.username}
                onChange={handleInputChange}
                className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
                disabled={loading}
                onKeyDown={handleCapsLockDown}
                onKeyUp={handleCapsLockUp}
              />
              
              <div className="relative w-70">
                <input 
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={credentials.password}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  className="bg-[#4B4A4A99] block text-white ps-4 pr-10 pt-2 pb-2 rounded-[4px] w-full border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em]"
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

              {error && (
                <div className='text-red-400 text-center mt-3 text-[0.85em]'>
                  {error}
                </div>
              )}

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
                  {loading ? 'LOGGING IN...' : 'LOGIN'}
                </button>
              </div>
            </form>

            {/* Forgot Password Link */}
            <div className='flex justify-center mt-4'>
              <Link 
                to="/forgot-password" 
                className='text-[#D4AC54] text-[0.85em] hover:underline font-[sans-serif] transition-all duration-300'
              >
                Forgot Password?
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Choice Modal */}
      {showAdminModal && (
        <AdminChoiceModal onChoice={handleAdminChoice} />
      )}
    </>
  )
}

export default Login