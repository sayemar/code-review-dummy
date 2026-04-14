import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CryptoJS from "crypto-js";
import '../css/LoginForm.css'; 
import Navbar from './Navbar';
import {useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock } from '@fortawesome/free-solid-svg-icons';

function LoginPage() {
  const navigate = useNavigate();
  // State to store input values and errors
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('')
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const apiUrl = import.meta.env.VITE_API_URL;
  useEffect(() => {
    if (loginSuccess){ 
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('username', username);
      navigate("/home")
    }
  }, [loginSuccess]);
  // Shared secret key (this should be securely exchanged between the frontend and backend)
  // Create a valid 16-byte key from the string
  const secretKey = CryptoJS.enc.Utf8.parse('1234567890123456');  // 16 bytes (128-bit)
 
// Function to encrypt data
  const encryptData = (data) => {
    const encrypted = CryptoJS.AES.encrypt(data, secretKey, {
      iv: CryptoJS.enc.Utf8.parse('1234567890123456'), // 16-byte IV (Initialization Vector)
      padding: CryptoJS.pad.Pkcs7,  // Padding scheme for AES
      mode: CryptoJS.mode.CBC,  // Cipher Block Chaining (CBC) mode
    }).toString();
    return encrypted;
  };


  // Handle form submission
  const handleSubmit = async (e) => {
    setError('');
    e.preventDefault();
    // Basic validation
    if (username === '' || password === '') {
      setError('Please fill in both fields');
      return;
    }

    try {
      setLoading(true);
      const enc_password = encryptData(password)

    //   // Sending the username and password to the backend (FastAPI)
      const response = await axios.post(`${apiUrl}/login`, {
        username:username,
        password:enc_password
      });

      // Handle the response from the backend
      if (response.data.success) {
        setToken(response.data.token)
        setError('');
        setLoginSuccess('success')

        console.log("Login successful:", response.data.token);

      } else {
        setLoading(false)
        setError('Invalid username or password');
      }
    } catch (err) {
      // Handle errors (e.g., network issues, server errors)
      setLoading(false)
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <>
      <Navbar />
      <div className="login-page">
        <div className="login-card">
          <h2 className="login-header">Login</h2>
          <hr className="login-divider" />
          <form  onSubmit={handleSubmit}>
            {/* Email Input */}
            <div className="input-group">
              <FontAwesomeIcon icon={faUser} className="input-icon" />
              <input
                type="username"
                id="username"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            {/* Password Input */}
            <div className="input-group">
              <FontAwesomeIcon icon={faLock} className="input-icon" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div style={{marginTop:'2rem'}}>

            {loading && <div className="spinner" style = {{justifySelf:'center', marginBottom:'10px'}}></div>}
            {error && <p className= "error-msg">{error}</p>}
            </div>
            {/* Submit Button */}
            <div className="d-grid">
              <button type="submit" className="login-button">
                Login
              </button>
            </div>

          </form>
        </div>

      </div>
    </>
  );
}

export default LoginPage;