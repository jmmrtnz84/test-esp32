import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import Login from './assets/pages/login'
import Home from "./assets/pages/Home";
import SalesPage from "./assets/pages/Sales";
import PaymentPage from "./assets/pages/Payment";
import GCash from "./assets/pages/GCashPayment";
import Maya from "./assets/pages/MayaPayment";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sales/:tableID" element={<SalesPage />} />
        <Route path="/payment/:tableID" element={<PaymentPage />} />
        <Route path="/gcash/:tableID" element={<GCash />} />
        <Route path="/maya/:tableID" element={<Maya />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
