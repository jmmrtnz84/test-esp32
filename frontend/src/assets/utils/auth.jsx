import { API_ENDPOINT } from './config'

export const authAPI = {
  baseURL: API_ENDPOINT,

  // Login function
  login: async (credentials) => {
    const response = await fetch(`${authAPI.baseURL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify(credentials),
    });
    const data = await response.json();
    return { response, data };
  },

  // Logout function
  logout: async () => {
    const response = await fetch(`${authAPI.baseURL}/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    const data = await response.json();
    return { response, data };
  },

  // Check authentication status
  checkAuth: async () => {
    const response = await fetch(`${authAPI.baseURL}/check-auth`, {
      credentials: 'include',
    });
    const data = await response.json();
    return { response, data };
  },
};

// Get current user from localStorage
export const getCurrentUser = () => {
  const userData = localStorage.getItem('user');
  return userData ? JSON.parse(userData) : null;
};

// Check if user has specific role
export const hasRole = (requiredRole) => {
  const user = getCurrentUser();
  return user && user.role === requiredRole;
};

// Check if user is admin
export const isAdmin = () => {
  return hasRole('admin');
};

// Check if user is regular user
export const isUser = () => {
  return hasRole('user');
};