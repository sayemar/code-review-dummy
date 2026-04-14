import '../css/MainPage.css';
import Navbar from './Navbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons'
import { useNavigate } from 'react-router-dom';
import React, { useState, useRef, useEffect } from 'react';


function MainPage() {
    const navigate = useNavigate();

    useEffect(() => {
        if (!sessionStorage.getItem('token')) {
            navigate('/')
            window.location.reload()
        }
    }, []);
    return (
        <>
            <Navbar />
            <div className="container">

                <main className="main">
                    <h1 className="title">Your AI Companion</h1>
                    <p className="tagline">
                        Chat Naturally. Compare Intelligently. <br />All in one place. Redefining usage of Inhouse LLMs.
                    </p>
                    <div className="buttonGroup" style={{ marginTop: '4rem' }}>
                        <button className="button" onClick={() => navigate('/chat')}>
                            <div className="infoWrapper" data-tooltip="Engage with a conversational AI that understands context, answers questions, and helps you brainstorm, code, or explore ideas.">
                                <FontAwesomeIcon icon={faCircleInfo} />
                            </div>
                            <div className="buttonContent">
                                <span className="whiteText">TRY THE</span>
                                <span className="softText">CHATBOT</span>
                            </div>
                        </button>

                        <div className="verticalDivider"></div>

                        <button className="button" onClick={() => navigate('/compare-output')}>
                            <div className="infoWrapper" data-tooltip="Upload or select two models and get a detailed comparison across performance metrics, architecture, and use-case suitability">
                                <FontAwesomeIcon icon={faCircleInfo} />
                            </div>
                            <div className="buttonContent">
                                <span className="whiteText">COMPARE</span>
                                <span className="softText">MODELS</span>
                            </div>
                        </button>


                    </div>
                </main>
            </div>
        </>
    );
}

export default MainPage;