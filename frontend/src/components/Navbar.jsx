// src/components/Navbar.jsx
import '../css/Navbar.css'
import { useNavigate, useLocation } from 'react-router-dom';
import React, {useState} from "react";

import LogoutModal from './LogoutModal';
import { FaPowerOff } from 'react-icons/fa';



function Navbar() {
  const [showModal, setShowModal] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

    const handleLogout = () => {
    sessionStorage.removeItem('token')
    window.location.href = '/'
    console.log(window.location.href)
    setShowModal(false);
    // window.location.reload()

  };
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <a className="navbar-brand" href="/home">
          <img src = 'src\assets\CONVERSAI.png' height="70px" style={{paddingLeft:'10px'}}/>
        </a> 
      </div>
      <div className="navbar-center">
        <h1 className="navbar-title">ConversAI</h1>
      </div>
{location.pathname !== "/" && (
  <div className="navbar-links">
    <a className="navbar-link" onClick={() => navigate('/about')}>About</a>
    <button className="logout-btn" onClick={() => setShowModal(true)}>
      <FaPowerOff />
    </button>
    <LogoutModal
      isOpen={showModal}
      onConfirm={handleLogout}
      onCancel={() => setShowModal(false)}
    />
  </div>
)}

    </nav>
  );
}

export default Navbar;
