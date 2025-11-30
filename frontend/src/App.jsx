import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import './index.css'
import Login from "./assets/pages/login";
import Home from "./assets/pages/Home";
import SalesPage from "./assets/pages/Sales";
import PaymentPage from "./assets/pages/Payment";
import ForgotPassword from "./assets/pages/ForgotPassword";
import ChangeUsername from "./assets/pages/ChangeUsername";
import ProtectedRoute from './assets/components/ProtectedRoute';
import MobilePaymentPage from "./assets/components/MobilePaymentPage";
import AccessDenied from "./assets/components/AccessDenied";

function App() {
  const [isMobileAccess, setIsMobileAccess] = useState(false);
  const [isCapsLock, setIsCapsLock] = useState(false);

  const handleCapsLockDown = (e) => {
    const caps = e.getModifierState("CapsLock");
    setIsCapsLock(caps);
  }

  const handleCapsLockUp = (e) => {
    const caps = e.getModifierState("CapsLock");
    setIsCapsLock(caps);
  }

  useEffect(() => {
    checkIfMobileAccess();
  }, []);

  const checkIfMobileAccess = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    const screenWidth = window.screen.width;
    
    // Check if it's a mobile device OR small screen
    const isMobileDevice = /mobile|android|iphone|ipad|blackberry|windows phone/.test(userAgent);
    const isSmallScreen = screenWidth < 768; // Less than tablet width
    
    // Check if they came from a QR code scan (has payment ID in URL)
    const hasPaymentId = window.location.pathname.includes('/mobile-payment/');
    
    // If it's mobile OR small screen OR came from QR code, restrict access
    if (isMobileDevice || isSmallScreen || hasPaymentId) {
      setIsMobileAccess(true);
    }
  };

  // If detected as mobile access, only show mobile payment routes
  if (isMobileAccess) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/mobile-payment/:paymentId" element={<MobilePaymentPage />} />
          <Route path="*" element={
            <AccessDenied message="This device can only access payment pages. Please scan a valid QR code to proceed with payment." />
          } />
        </Routes>
      </BrowserRouter>
    );
  }

  // Full access for desktop devices
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login handleCapsLockDown={handleCapsLockDown} handleCapsLockUp={handleCapsLockUp} isCapsLock={isCapsLock}/>} />
        <Route path="/forgot-password" element={<ForgotPassword handleCapsLockDown={handleCapsLockDown} handleCapsLockUp={handleCapsLockUp} isCapsLock={isCapsLock}/>} />
        <Route path="/change-username" element={<ChangeUsername handleCapsLockDown={handleCapsLockDown} handleCapsLockUp={handleCapsLockUp} isCapsLock={isCapsLock}/>} />
        <Route path="/mobile-payment/:paymentId" element={<MobilePaymentPage />} />
        
        {/* Protected routes - require authentication */}
        <Route 
          path="/home" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/sales/:tableID" 
          element={
            <ProtectedRoute>
              <SalesPage handleCapsLockDown={handleCapsLockDown} handleCapsLockUp={handleCapsLockUp} isCapsLock={isCapsLock}/>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/payment/:tableID" 
          element={
            <ProtectedRoute>
              <PaymentPage handleCapsLockDown={handleCapsLockDown} handleCapsLockUp={handleCapsLockUp} isCapsLock={isCapsLock}/>
            </ProtectedRoute>
          } 
        />
        
        {/* Catch-all route - redirect to login if user try to access an undefined route.)*/}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;