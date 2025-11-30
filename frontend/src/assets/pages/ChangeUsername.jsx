import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RJLogo from '../images/RJ-Logo.png';
import LoginWallpaper from '../images/LoginWallpaper.png';
import { API_ENDPOINT } from '../utils/config';

function ChangeUsername({ handleCapsLockDown, handleCapsLockUp, isCapsLock }) {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    oldUsername: '',
    newUsername: '',
    confirmUsername: ''
  });
  const [userAccounts, setUserAccounts] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Change Username - SARGO";
    checkAdminAuth();
    fetchUserAccounts();
  }, []);

  const checkAdminAuth = async () => {
    try {
      const response = await fetch(`${API_ENDPOINT}/check-auth`, {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (!data.authenticated || data.user.role !== 'admin') {
        navigate('/');
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      navigate('/');
    }
  };

  const fetchUserAccounts = async () => {
    try {
      const response = await fetch(`${API_ENDPOINT}/get-user-accounts`, {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (response.ok && data.users) {
        setUserAccounts(data.users);
        if (data.users.length > 0) {
          setFormData(prev => ({ ...prev, oldUsername: data.users[0] }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch user accounts:', err);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.oldUsername || !formData.newUsername || !formData.confirmUsername) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.newUsername !== formData.confirmUsername) {
      setError('Usernames do not match');
      return;
    }

    if (formData.newUsername.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (formData.newUsername === formData.oldUsername) {
      setError('New username must be different from the old username');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_ENDPOINT}/change-username`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ 
          old_username: formData.oldUsername,
          new_username: formData.newUsername
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Username changed successfully!');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError(data.error || 'Failed to change username');
      }
    } catch (err) {
      console.error('Error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="h-screen w-full bg-cover bg-center" style={{ backgroundImage: `url(${LoginWallpaper})` }}>
        <div className='flex justify-center items-center h-screen'>
          <div className='bg-[#0f2c39] p-10 md:p-15 rounded-[10px] border-3 border-[#D4AC54]'>
            <img className='w-30 md:w-40 m-auto' src={RJLogo} alt="RJ Logo" />
            
            <form onSubmit={handleSubmit}>
              <p className='text-[#F5F5F5] font-[sans-serif] mt-5 text-center mb-5 text-[0.9em]'>
                Change Username for User Account
              </p>
              
              <select 
                name="oldUsername"
                value={formData.oldUsername}
                onChange={handleInputChange}
                className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
                disabled={loading}
              >
                {userAccounts.length > 0 ? (
                  userAccounts.map(username => (
                    <option key={username} value={username}>{username}</option>
                  ))
                ) : (
                  <option value="">No user accounts available</option>
                )}
              </select>
              
              <input 
                type="text"
                name="newUsername"
                placeholder='New Username' 
                value={formData.newUsername}
                onChange={handleInputChange}
                className='bg-[#4B4A4A99] block text-white ps-4 pt-2 pb-2 rounded-[4px] w-70 border focus:border-[#D4AC54] outline-none font-[sans-serif] text-[0.9em] mb-4'
                disabled={loading}
                onKeyDown={handleCapsLockDown}
                onKeyUp={handleCapsLockUp}
              />
              
              <input 
                type="text"
                name="confirmUsername"
                placeholder='Confirm New Username' 
                value={formData.confirmUsername}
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

              <div className='flex justify-center'>
                <button 
                  type="submit"
                  disabled={loading}
                  className={`bg-[#D4AC54] py-2.5 px-12 rounded-[5px] text-[0.9em] text-white font-bold font-[sans-serif] mt-7 transition-opacity duration-500 cursor-pointer ${
                    loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-75'
                  }`}
                >
                  {loading ? 'CHANGING...' : 'CHANGE USERNAME'}
                </button>
              </div>
            </form>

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

export default ChangeUsername;