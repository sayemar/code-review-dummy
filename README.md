# ConversAI

## Overview

This project is a secure, LLM interaction application. It provides a React-based frontend with two modes; Chat Mode for natural one-on-one interactions and Comparison Mode to evaluate two models side by side; while a FastAPI backend handles requests, routes them to the hosted LLMs, and stores conversation history in a Microsoft SQL Server database. The app delivers a familiar, intuitive interface with markdown, boosting productivity and enabling teams to leverage internal LLMs effectively in a compliant environment.

## Features
 
- **Secure & Compliant**: Uses only internal LLM APIs.  
- **Chat Mode**: Natural conversational interface.  
- **Comparison Mode**: Parallel evaluation of two models with side-by-side results.  
- **Conversation History**: Persistent logs stored in DBs.  
- **FastAPI Backend**: Efficient query handling & API routing.  
- **React Frontend**: Modern UI with a clean and intuitive design.  
 
---
## Getting Started

### Installation

To get started with ConversAI, follow these steps:

1. **Clone the Repository**  
   First, clone the repository to your local machine using `git`:
   ```sh
   git clone https://gitlab.issgovernance.com/qbitanalytics/qbittools/hackathon_2025.git
   ```

2. **Install Dependencies**  
   Once the repository is cloned, navigate to the directory containing `requirements.txt`, and install the necessary packages using `pip` for the backend directory:
   ```sh
   cd backend
   pip install -r requirements.txt
   ```
   This will install all the required libraries specified in the `requirements.txt` file. Now, you need to navigate to the frontend directory and install frontend dependencies
   ```sh
   cd ../frontend
   npm install
   ```


### Running the Tool

1. After installing the dependencies, run the tool.
To run this tool, you will need two terminals (preferably Command Prompt or PowerShell).

### Step 1: Start the backend server

1. Open the first terminal.
2. Navigate to the `backend` directory:
    ```sh
    cd "backend"
    ```
3. Start the `FastAPI backend server` for all the endpoints required to run the application:
    ```sh
    uvicorn backend_app:app --reload
    ```

### Step 2: Start the frontend server

1. Open the second terminal.
2. Run the application:
    ```sh
    cd frontend
    npm run dev
    ```

The website should automatically open in your web browser. If it doesn't, click on the link displayed in the second terminal where the application is running.


## How to Use the Tool

### 1. **Landing Page**
The application starts on a landing page offering two primary modes of operation. Select a mode to navigate to its dedicated page.
![Home Page](assets/images/home.png)

### 2. **TRY THE CHATBOT**
In this mode, you can converse with a single model that you can choose from the list of available LLMs.

**Model Selection**: Click "Select Model". A dropdown with all available models appears, select appropriate model to start a conversation and click new chat.

**Chat History**: All the prompts and responses are stored in a secure database, this data is used to preserve chat history in case of session termination. When you log back in after logging out, chat history will be intact for a week.
![TRY THE CHATBOT Mode](assets/images/chatbot.png)

### 3. **COMPARISON MODE**
This mode is a side by side comparison for the output received from 2 different models.

**Model Selection**: Select the models that you wish to compare results from.
![COMPARE MODELS Mode](assets/images/compare.png)

## Authors

- **Isha Desai** – [Email](isha.desai@iss-stoxx.com)
- **Alekhya Gorugantu** – [Email](alekhya.gorugantu@iss-stoxx.com)
- **Hersh Vitekar** – [Email](hersh.vitekar@iss-stoxx.com)

## Contributing

If you would like to contribute to this tool, feel free to fork the repository and submit a pull request. Contributions are welcome in the form of code improvements, bug fixes, and documentation enhancements.

## License

This project is licensed under the ISS STOXX License.

---