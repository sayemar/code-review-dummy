import { useEffect } from 'react';
import '../css/About.css';
import Navbar from './Navbar';
import { useNavigate } from "react-router-dom";

const About = () => {

    useEffect(() => {
        document.body.classList.add('body-overflow');

        return () => {
            document.body.classList.remove('body-overflow');
        };
    }, []);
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
            <div className="about-container">
                <h1>About ConversAI</h1>
                <p className="description">
                    ConversAI is a secure, enterprise-grade LLM interaction platform built on ISS's in-house language models.
                    It offers two primary modes: <strong>Chat Mode</strong> for natural conversations with model selection and
                    persistent history, and <strong>Comparison Mode</strong> for side-by-side evaluation of models with elapsed time tracking.
                    Powered by a React frontend and FastAPI backend, it ensures compliance, performance, and productivity for internal teams.
                </p>

                <hr className="divider" />

                <h2>Key Features</h2>
                <div className="features-grid">
                    <div className="feature-box">
                        <h3>Secure & Compliant</h3>
                        <p>Utilizes only internal ISS LLM APIs ensuring data privacy and regulatory compliance.</p>
                    </div>
                    <div className="feature-box">
                        <h3>Chat Mode</h3>
                        <p>Engage in natural conversations with model selection and persistent history.</p>
                    </div>
                    <div className="feature-box">
                        <h3>Comparison Mode</h3>
                        <p>Evaluate two models side-by-side with elapsed time tracking for performance insights.</p>
                    </div>
                    <div className="feature-box">
                        <h3>Conversation History</h3>
                        <p>All interactions are stored securely in a Microsoft SQL Server database.</p>
                    </div>
                    <div className="feature-box">
                        <h3>FastAPI Backend</h3>
                        <p>Handles requests efficiently with LDAP-based authentication and robust routing.</p>
                    </div>
                    <div className="feature-box">
                        <h3>React Frontend</h3>
                        <p>Modern, markdown-friendly UI for seamless user experience and productivity.</p>
                    </div>
                </div>

                <hr className="divider" />

                <h2>Authors</h2>
                <p className="authors">
                    Built with 💙 by
                    <br />
                    <a href="mailto:isha.desai@iss-stoxx.com">Isha Desai</a>
                    <br />
                    <a href="mailto:alekhya.gorugantu@iss-stoxx.com">Alekhya Gorugantu</a>
                    <br />
                    <a href="mailto:hersh.vitekar@iss-stoxx.com">Hersh Vitekar</a>
                </p>
            </div>
        </>
    );
};

export default About;
