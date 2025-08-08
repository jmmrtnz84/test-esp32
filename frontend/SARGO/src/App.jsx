import { BrowserRouter, Routes, Route } from "react-router-dom";
import './index.css'
import Login from './assets/pages/login'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
