from typing import Dict
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from helpers.llm_helpers import get_model_names, ChatTitle, get_chat_title, ChatResponse, get_chat_response
from helpers.db_helpers import ChatHistory, get_chat_dictionaries, insert_chat_history, get_all_history, delete_chat_history
from helpers.upload_helper import extract_text
from backend_config import conn
import time
from uuid import uuid4
from decryption import decrypt_data
from authentication import authentication

# Initialize FastAPI app
app = FastAPI()

origins = ["http://localhost:5173", "http://conversai.qb-dev.m3s7.issgovernance.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],    
    allow_headers=["*"], 
)

class Data(BaseModel):
    """
    Data model for user login credentials.
    """
    username: str
    password: str

class AllHistoryPayload(BaseModel):
    """
    Data model for fetching all chat history for a user.
    """
    username: str

class DeleteChatPayload(BaseModel):
    """
    Data model for deleting a particular chat's history for a user.
    """
    username: str
    chat_title: str


class HistoryPayload(BaseModel):
    """
    Data model for storing chat history payload.
    """
    chat_name: str
    username: str
    user: str
    model: str
    model_name: str

# Dictionary to store active user sessions
sessions: Dict[str, Dict] = {}

# OAuth2 scheme for token-based authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/models")
def fetch_models():
    """
    Endpoint to fetch available model names.
    """
    return {"models": get_model_names()}

@app.post("/chat/title")
def fetch_chat_title(request: ChatTitle):
    """
    Endpoint to generate a chat title based on the user's prompt.
    """
    return {"chat_title": get_chat_title(request.prompt)}

@app.post("/chat/response")
def fetch_chat_response(request: ChatResponse):
    """
    Endpoint to get a response from the selected LLM model.
    """
    response, time = get_chat_response(request.model_name, request.prompt, request.history)
    return {"response": response, "time_taken": time}

@app.post("/chat/user-history")
def fetch_chat_history(request: ChatHistory):
    """
    Endpoint to retrieve stored chat history for a given title.
    """
    return {"history": get_chat_dictionaries(request.title, conn)}

@app.post("/login")
async def login(data: Data):
    """
    Endpoint to authenticate user login.

    Decrypts password, verifies credentials, and returns a session token.
    """
    # print(data.username)
    data.password = decrypt_data(data.password)
    response = authentication(data)
    # time.sleep(10)
    # response = 'success'
    if response == 'success':
        session_id = str(uuid4())  # Generate a unique session ID
        sessions[session_id] = {
            "username": data.username, "password": data.password}
        send_response = JSONResponse(
            content={"success": True, "token": session_id}, status_code=200)
        return send_response
    else:
        return JSONResponse(content={"success": False}, status_code=200)

@app.post("/chat/store")
async def create_llm_interaction(payload: HistoryPayload):
    """
    Endpoint to store a new LLM interaction in the database.
    """
    try:
        rows_affected = insert_chat_history(payload, conn)
        if rows_affected:
            return {"message": "LLM interaction recorded successfully"}
        else:
            return JSONResponse(status_code=500, content={"detail": "Failed to record LLM interaction"})
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})

@app.post("/chat/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Endpoint to upload a file and extract its text content.

    Supports .txt, .log, .docx, and .pdf formats.
    """
    file_bytes = await file.read()
    # Extract text from uploaded file using helper function
    content = extract_text(file_bytes, file.filename, file.content_type)
    # Return filename and extracted content
    return {"filename": file.filename, "content": content}

@app.post("/chat/all-history")
async def get_user_history(payload: AllHistoryPayload):
    """
    Endpoint to fetch all chat data for a user when they login
    """
    try:
        history_df = get_all_history(payload.username, conn)
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})
    return {"username": payload.username, "history": history_df}

@app.post("/chat/delete-chat")
async def delete_chat(payload: DeleteChatPayload):
    """
    Endpoint to delete a specific chat for a user
    """
    try:
        delete_status = delete_chat_history(payload.username, payload.chat_title, conn)
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": str(e)})

    return {"message": delete_status}
