import ChatApp from './components/ChatApp'
import LoginPage from './components/Login';
import MainPage from './components/MainPage';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import DualResponsePage from './components/DualResponsePage';
import About from './components/About';
import UploadTextFilePage from './components/upload';
function App() {
  return (
    <Router>
      <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/home" element={<MainPage />} />
      <Route path="/chat" element={<ChatApp />} />
      <Route path="/about" element={<About />} />
      <Route path="/compare-output" element={<DualResponsePage />} />
      <Route path="/upload" element={<UploadTextFilePage />} />
      </Routes>
      </Router>
  )
}

export default App
