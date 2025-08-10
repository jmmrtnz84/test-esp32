import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import Login from './assets/pages/login'
import Home from "./assets/pages/Home";
import SalesPage from "./assets/pages/Sales";
import PaymentPage from "./assets/pages/Payment";
import PaymentMethod from "./assets/pages/QRPayment";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sales/:tableID" element={<SalesPage />} />
        <Route path="/payment/:tableID" element={<PaymentPage />} />
        <Route path="/qr-payment/:tableID/:method" element={<PaymentMethod />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
