import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import Login from './assets/pages/login'
import Home from "./assets/pages/Home";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
