import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { CopyBlock } from 'react-code-blocks';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faPlus, faFileAlt } from '@fortawesome/free-solid-svg-icons';
import Navbar from './Navbar';
import '../css/DualResponsePage.css';
import { useNavigate } from "react-router-dom";


function DualResponsePage() {
    const [question, setQuestion] = useState('');
    const [qaList, setQaList] = useState([]);
    const [modelOptions, setModelOptions] = useState([]);
    const [selectedLeftModel, setSelectedLeftModel] = useState('');
    const [selectedRightModel, setSelectedRightModel] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [fileName, setFileName] = useState('');

    const [fileContent, setFileContent] = useState('');

    const apiUrl = import.meta.env.VITE_API_URL;
    const textareaRef = useRef(null);

    const navigate = useNavigate();
    
    useEffect(() => {
        if (!sessionStorage.getItem('token')) {
            navigate('/')
            window.location.reload()
        }
    }, []);

    useEffect(() => {
        setIsLoading(true)
        fetch(`${apiUrl}/models`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to fetch models');
                }
                return response.json();
            })
            .then((data) => {
                setModelOptions(data.models);
                setSelectedLeftModel(data.models[0]);
                setSelectedRightModel(data.models[0]);
                setIsLoading(false)
            })
            .catch((error) => {
                console.error('Error fetching models:', error);
            });
    }, []);

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;
        setFileName(selectedFile.name);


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

            setFileContent(extractedText); // ✅ store separately
        } catch (error) {
            console.error('Error uploading file:', error);
            alert('Failed to extract content from file.');
        }
    };


    const handleInputChange = (e) => {
        setQuestion(e.target.value);
        autoResizeTextarea();
    };

    const autoResizeTextarea = () => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = `${textarea.scrollHeight}px`;
        }
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            console.log('Copied to clipboard');
        }).catch((err) => {
            console.error('Failed to copy:', err);
        });
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;
        setIsLoading(true); // Start loading

        try {
            const fullPrompt = question + '\n' + fileContent;

            const requestBody = {
                prompt: fullPrompt,
                history: []
            };


            const [responseA, responseB] = await Promise.all([
                fetch(`${apiUrl}/chat/response`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...requestBody, model_name: selectedLeftModel })
                }),
                fetch(`${apiUrl}/chat/response`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...requestBody, model_name: selectedRightModel })
                })
            ]);

            if (!responseA.ok || !responseB.ok) {
                throw new Error('One or both responses failed');
            }

            const [dataA, dataB] = await Promise.all([
                responseA.json(),
                responseB.json()
            ]);

            const newEntry = {
                question,
                responseA: dataA.response || 'No response received.',
                timeA: dataA.time_taken || '',
                responseB: dataB.response || 'No response received.',
                timeB: dataB.time_taken || ''
            };


            setQaList([...qaList, newEntry]);
            setQuestion('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        } catch (error) {
            console.error('Error during parallel POST requests:', error);
        } finally {
            setFileContent('')
            setIsLoading(false); // End loading
        }
    };


    return (
        <div className="app-container">
            <div className="layout">
                <div className="main-content">
                    <Navbar />

                    <div className="dropdown-row">
                        <div className="dropdown-container">
                            <select
                                id="leftDropdown"
                                className="custom-dropdown"
                                value={selectedLeftModel}
                                onChange={(e) => setSelectedLeftModel(e.target.value)}
                            >
                                {modelOptions.map((model, index) => (
                                    <option key={index} value={model}>{model}</option>
                                ))}
                            </select>
                        </div>

                        <div className="dropdown-container">
                            <select
                                id="rightDropdown"
                                className="custom-dropdown"
                                value={selectedRightModel}
                                onChange={(e) => setSelectedRightModel(e.target.value)}
                            >
                                {modelOptions.map((model, index) => (
                                    <option key={index} value={model}>{model}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="response-box">
                        {qaList.map((entry, index) => (
                            <div key={index} className="qa-entry">
                                <div className="text-start">
                                    <div className="question-bubble">{entry.question}</div>
                                </div>
                                <div className="dual-response-row">
                                    <div className="response-tab">
                                        <div className="response-header">
                                            <div className="response-meta">Time Taken {entry.timeA}</div>
                                            <button className="copy-button" onClick={() => handleCopy(entry.responseA)}>
                                                <FontAwesomeIcon icon={faCopy} />
                                            </button>
                                        </div>
                                        <div className="response-bubble">
                                            <ReactMarkdown>{entry.responseA}</ReactMarkdown>
                                        </div>
                                    </div>
                                    <div className="response-tab">
                                        <div className="response-header">
                                            <div className="response-meta">Time Taken {entry.timeB}</div>
                                            <button className="copy-button" onClick={() => handleCopy(entry.responseB)}>
                                                <FontAwesomeIcon icon={faCopy} />
                                            </button>
                                        </div>
                                        <div className="response-bubble">
                                            <ReactMarkdown>{entry.responseB}</ReactMarkdown>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        ))}
                    </div>

                    <form className="custom-input-form" onSubmit={handleSubmit}>
                        <div className="input-wrapper">
                            <button
                                type="button"
                                className="plus-button"
                                onClick={() => document.getElementById('fileInput').click()}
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
                                    <span className="file-name">{fileName}</span>
                                </div>
                            )}
                            <textarea
                                ref={textareaRef}
                                className="custom-textarea"
                                placeholder="Ask your question..."
                                value={question}
                                onChange={handleInputChange}
                                rows={1}
                            />
                            <button type="submit" className="custom-button">Submit</button>
                        </div>
                    </form>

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

export default DualResponsePage;
