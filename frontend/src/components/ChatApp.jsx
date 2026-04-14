import React, { useState, useRef, useEffect } from 'react';
import '../css/ChatApp.css';
import Navbar from './Navbar';
import ReactMarkdown from 'react-markdown';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faPlus, faFileAlt, faTrash } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from "react-router-dom";

function ChatApp() {
  const [question, setQuestion] = useState('');
  const [chats, setChats] = useState([]); // array of { title, messages: [] }
  const [currentChatIndex, setCurrentChatIndex] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');
  const [modelOptions, setModelOptions] = useState([]);


  const apiUrl = import.meta.env.VITE_API_URL;
  const [fileContent, setFileContent] = useState('');


  const [llmOutput, setLlmOutput] = useState("Loading response...");

  const textareaRef = useRef(null);

  const navigate = useNavigate();
  
  useEffect(() => {
    if (!sessionStorage.getItem('token')) {
      navigate('/')
      window.location.reload()
    }
  }, []);

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setIsLoading(true)
        const res = await fetch(`${apiUrl}/models`);
        const data = await res.json();
        if (Array.isArray(data.models)) {
          setModelOptions(data.models);
          setIsLoading(false)
        } else {
          console.error('Unexpected response format:', data);
        }
      } catch (error) {
        console.error('Failed to fetch models:', error);
      }
    };

    fetchModels();
  }, []);

  useEffect(() => {
  const fetchChatHistory = async () => {
    try {
      const username = sessionStorage.getItem('username');
      const res = await fetch(`${apiUrl}/chat/all-history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });

      const data = await res.json();
      const history = data.history || {};

      // Preserve backend order using Object.entries() directly
      const loadedChats = Object.entries(history).map(([title, messages]) => {
        const sortedMessages = [...messages].sort((a, b) =>
          new Date(a.timestamp) - new Date(b.timestamp)
        );

        return {
          title,
          messages: sortedMessages.map(msg => ({
            question: msg.user,
            response: msg.model
          })),
          time: sortedMessages.map(msg => msg.timestamp)
        };
      });

      setChats(loadedChats);
      if (loadedChats.length > 0) {
        setCurrentChatIndex(0); // show first chat from backend
      }
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  fetchChatHistory();
}, []);


  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const allowedTypes = [
      'text/plain',
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      alert('Please upload a valid .txt, .pdf or .docx file');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch(`${apiUrl}/chat/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      const extractedText = data.content || '';
      setFileContent(extractedText); // store separately
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to extract content from file.');
    }
  };

  const handleInputChange = (e) => {
    setQuestion(e.target.value);
    autoResizeTextarea();
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      console.log('Copied to clipboard');
    }).catch((err) => {
      console.error('Failed to copy:', err);
    });
  };

  const handleDeleteChat = async (chatTitle) => {
  const username = sessionStorage.getItem('username');
  const confirmed = window.confirm(`Are you sure you want to delete "${chatTitle}"?`);

  if (!confirmed) return;

  try {
    const res = await fetch(`${apiUrl}/chat/delete-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, chat_title: chatTitle })
    });

    const result = await res.json();
    if (res.ok) {
      const updatedChats = chats.filter(chat => chat.title !== chatTitle);
      setChats(updatedChats);
      setCurrentChatIndex(updatedChats.length > 0 ? 0 : null);
      alert(`Chat "${chatTitle}" deleted successfully.`);
    } else {
      alert("Failed to delete chat: " + result.detail);
    }
  } catch (error) {
    console.error("Error deleting chat:", error);
    alert("Something went wrong.");
  }
};


  const autoResizeTextarea = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setIsLoading(true);


    const updatedChats = [...chats];
    const chat = updatedChats[currentChatIndex];

    try {
      // Fetch title if first message
      if (chat.messages.length === 0) {
        const titleRes = await fetch(`${apiUrl}/chat/title`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: question })
        });

        const titleData = await titleRes.json();
        chat.title = titleData.chat_title || 'Untitled';
      }

      // Prepare history
      let history = [];
      if (chat.messages.length > 0) {
        const historyRes = await fetch(`${apiUrl}/chat/user-history`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: chat.title })
        });

        const historyData = await historyRes.json();
        if (Array.isArray(historyData.history)) {
          history = historyData.history.map(item => ({
            user: item.user,
            model: item.model
          }));
        }
      }

      const requestBody = {
        prompt: question + '\n' + fileContent,
        history: history
      };


      const response = await fetch(`${apiUrl}/chat/response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...requestBody, model_name: selectedOption })
      });

      const llm_response = await response.json();
      const actualOutput = llm_response.response || 'No response received';

      // Push the message with the actual response
      const newMessage = {
        question,
        response: actualOutput
      };
      console.log(chat)

      chat.messages.push(newMessage);
      chat.time.push(llm_response.time_taken)
      updatedChats[currentChatIndex] = chat;
      setChats(updatedChats);
      setLlmOutput(actualOutput);

      // Send chat data to /chat/store
      await fetch(`${apiUrl}/chat/store`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_name: chat.title || 'Untitled',
          username: sessionStorage.getItem('username'),
          user: question,
          model: actualOutput,
          model_name: selectedOption
        })
      });

    } catch (err) {
      console.error('Error fetching response:', err);
    } finally {
      setIsLoading(false);
      setFileContent('')
      setQuestion('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };


  const handleNewChat = () => {
    const newChat = { title: '', messages: [], time: [] };
    const updatedChats = [...chats, newChat];
    setChats(updatedChats);
    setCurrentChatIndex(updatedChats.length - 1);
    setQuestion('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

return (
  <div className="app-container">
    <Navbar />
    <div className="layout">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-content" style={{ paddingTop: '70px' }}>
          {/* Dropdown */}
          <select
            className="sidebar-dropdown"
            value={selectedOption}
            onChange={(e) => setSelectedOption(e.target.value)}
          >
            <option value="" disabled>Select Model</option>
            {modelOptions.map((model, index) => (
              <option key={index} value={model}>{model}</option>
            ))}
          </select>
          <button className="sidebar-tab new-chat" onClick={handleNewChat} disabled={!selectedOption}>
            + New Chat
          </button>
          <hr className="sidebar-divider" />
  
          <div className='sidebar-chats'>
            {[...chats].map((chat, originalIndex) => {
              const reversedIndex = chats.length - 1 - originalIndex;
              const chatData = chats[reversedIndex];
              return (
                <div key={reversedIndex} className="sidebar-tab-wrapper">
  <div
    className={`sidebar-tab ${reversedIndex === currentChatIndex ? 'active' : ''}`}
    onClick={() => setCurrentChatIndex(reversedIndex)}
  >
    <ReactMarkdown>{chatData.title || 'Untitled'}</ReactMarkdown>
  </div>
  <button
    className="delete-chat-icon-anchored"
    onClick={(e) => {
      e.stopPropagation();
      handleDeleteChat(chatData.title);
    }}
    title="Delete this chat"
  >
    <FontAwesomeIcon icon={faTrash} />
  </button>
</div>

              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="response-box">
          {currentChatIndex !== null &&
            chats[currentChatIndex]?.messages.slice().map((entry, index) => (
              <div key={index}>
                <div className="mb-3 text-end">
                  <div className="question-bubble">{entry.question}</div>
                </div>
                <div className="mb-3 text-start response-meta-container" style={{ height: 'auto' }}>
                  <div className="response-meta">
                    Time Taken {chats[currentChatIndex]?.time[index]?.includes('T') ? 'NA' : chats[currentChatIndex]?.time[index]}
                  </div>
                  <button className="copy-button" onClick={() => handleCopy(llmOutput)}>
                    <FontAwesomeIcon icon={faCopy} />
                  </button>
                </div>
                <div className="response-bubble"><ReactMarkdown>{entry.response}</ReactMarkdown></div>
              </div>
            ))}
        </div>

        {/* Input Form */}
        {currentChatIndex !== null && (
          <form className="custom-input-form" onSubmit={handleSubmit}>
            <div className="input-wrapper">
              <button
                type="button"
                className="plus-button"
                onClick={() => {
                  if (selectedOption) {
                    document.getElementById('fileInput').click();
                  }
                }}
                disabled={!selectedOption}
                title={!selectedOption ? 'Please select a model to enable file upload' : ''}
              >
                <FontAwesomeIcon icon={faPlus} />
              </button>

              <input
                type="file"
                id="fileInput"
                accept=".txt,.pdf,.docx"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              {fileContent && (
                <div className="file-indicator">
                  <FontAwesomeIcon icon={faFileAlt} className="file-icon" />
                </div>
              )}
              <textarea
                ref={textareaRef}
                className={`custom-textarea ${!selectedOption ? 'input-disabled' : ''}`}
                placeholder="Ask your question..."
                value={question}
                onChange={handleInputChange}
                rows={1}
                disabled={!selectedOption}
                title={!selectedOption ? 'Please select a model to enable input' : ''}
              />
              <button
                type="submit"
                className={`custom-button ${!selectedOption ? 'input-disabled' : ''}`}
                disabled={!selectedOption || !question.trim()}
                title={!selectedOption ? 'Please select a model to enable submission' : ''}
              >
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>

    {isLoading && (
      <div className="loading-overlay">
        <div className="dot-loader">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    )}
  </div>
);

}

export default ChatApp;
