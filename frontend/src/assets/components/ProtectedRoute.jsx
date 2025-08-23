import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { API_ENDPOINT } from '../utils/config';

const ProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = checking, true/false = result
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      const response = await fetch(`${API_ENDPOINT}/check-auth`, {
        credentials: 'include',
      });
      const data = await response.json();
      
      setIsAuthenticated(data.authenticated);
      
      if (data.authenticated) {
        // Update localStorage with user data
        localStorage.setItem('user', JSON.stringify(data.user));
      } else {
        // Clear localStorage if not authenticated
        localStorage.removeItem('user');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  };

  // Show loading animationz while checking authentication
  if (loading) {
    return (
      <div className="h-screen flex justify-center items-center bg-[#0f2c39]">
        <div className="text-[#D4AC54] text-xl font-bold">Loading...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Render the protected component if authenticated
  return children;
};

export default ProtectedRoute;