import requests
import json
import time
from fastapi import HTTPException
from pydantic import BaseModel
from backend_config import SERVER, MODEL_INFO_URL, API_KEY, TEXT_PROMPT_URL
from helpers.prompt_text import TITLE_SYSTEM_INSTRUCTIONS, RESPONSE_SYSTEM_INSTRUCTIONS

def get_model_names():
    """
    Fetches a list of available internal model names from the model info endpoint.

    Returns:
        list: A list of model names marked as internal.

    Raises:
        HTTPException: If the request to the model info endpoint fails.
    """
    endpoint_url = SERVER + MODEL_INFO_URL
    headers = {
        "accept": "application/json",
        "x-api-key": API_KEY,
    }
    response = requests.get(endpoint_url, headers=headers)
    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code, detail="Failed to fetch model names"
        )
    return response.json().get("internal", [])

class ChatTitle(BaseModel):
    """
    Pydantic model for chat title generation request.

    Attributes:
        prompt (str): The user's initial prompt to generate a title from.
    """
    prompt: str

def get_chat_title(prompt: str):
    """
    Sends a prompt to the chat title generation endpoint and returns the generated title.

    Args:
        prompt (str): The user's input prompt.

    Returns:
        str: The generated chat title.

    Raises:
        HTTPException: If the request to the title generation endpoint fails.
    """
    endpoint_url = SERVER + TEXT_PROMPT_URL
    payload = json.dumps(
        {
            "model_parameters": {
                "name": "gemma3:27b",
                "internal": True,
                "max_tokens": 1024,
                "temperature": 0.2,
                "top_k": 50,
                "top_p": 0.92,
            },
            "service_name": "CHAT_BOT",
            "prompt": prompt,
            "system_instructions": TITLE_SYSTEM_INSTRUCTIONS,
        }
    )
    headers = {
        "accept": "application/json",
        "x-api-key": API_KEY,
        "Content-Type": "application/json",
    }

    response = requests.post(endpoint_url, headers=headers, data=payload)

    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail="Failed to generate chat title")

    return response.json().get('response', '').strip()

def format_time(seconds):
    """
    Formats a time duration in seconds into a human-readable string.

    Args:
        seconds (float): The time duration in seconds.

    Returns:
        str: A formatted string like '2 min 15 secs'.
    """
    minutes = int(seconds // 60)
    remaining_seconds = round(seconds % 60)
    
    parts = []
    if minutes > 0:
        parts.append(f"{minutes} min")
    if remaining_seconds > 0 or minutes == 0:
        parts.append(f"{remaining_seconds} secs")
    
    return " ".join(parts)

class ChatResponse(BaseModel):
    """
    Pydantic model for chat response generation request.

    Attributes:
        model_name (str): The name of the model to use.
        prompt (str): The user's input prompt.
        history (list): The previous messages in the conversation.
    """
    model_name: str
    prompt: str
    history: list

def get_chat_response(model_name: str, prompt: str, history: list):
    """
    Sends a prompt and conversation history to the chat response endpoint and returns the model's reply.

    Args:
        model_name (str): The name of the model to use.
        prompt (str): The user's input prompt.
        history (list): The previous messages in the conversation.

    Returns:
        tuple: A tuple containing the model's response and the time taken to generate it.

    Raises:
        HTTPException: If the request to the chat response endpoint fails.
    """
    start_time = time.time()
    endpoint_url = SERVER + TEXT_PROMPT_URL
    payload = json.dumps(
        {
            "model_parameters": {
                "name": model_name,
                "internal": True,
                "max_tokens": 2048,
                "temperature": 0.8,
                "top_k": 50,
                "top_p": 0.92,
            },
            "service_name": "CHAT_BOT",
            "prompt": prompt,
            "system_instructions": RESPONSE_SYSTEM_INSTRUCTIONS,
            "history": history
        }
    )
    headers = {
        "accept": "application/json",
        "x-api-key": API_KEY,
        "Content-Type": "application/json",
    }

    response = requests.post(endpoint_url, headers=headers, data=payload)
    end_time = time.time()

    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail="Failed to generate chat response")

    return response.json().get('response', '').strip(), format_time(end_time - start_time)