import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import './index.css'
import Login from "./assets/pages/login";
import Home from "./assets/pages/Home";
import SalesPage from "./assets/pages/Sales";
import PaymentPage from "./assets/pages/Payment";
import ForgotPassword from "./assets/pages/ForgotPassword";
import ProtectedRoute from './assets/components/ProtectedRoute';
import MobilePaymentPage from "./assets/components/MobilePaymentPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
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
              <SalesPage />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/payment/:tableID" 
          element={
            <ProtectedRoute>
              <PaymentPage />
            </ProtectedRoute>
          } 
        />
        
        {/* Catch-all route - redirect to login if user try to access an undefined route.)*/}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App