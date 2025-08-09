import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import Login from './assets/pages/login'
import Home from "./assets/pages/Home";
import SalesPage from "./assets/pages/Sales";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/sales/:tableID" element={<SalesPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
