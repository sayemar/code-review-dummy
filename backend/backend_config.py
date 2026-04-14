import os
from dotenv import load_dotenv
from helpers.db_connect import Connect

# Load environment variables from .env file
load_dotenv()

# Read values from environment
SERVER = os.getenv("SERVER")
MODEL_INFO_URL = os.getenv("MODEL_INFO_URL")
API_KEY = os.getenv("API_KEY")
TEXT_PROMPT_URL = os.getenv("TEXT_PROMPT_URL")

# Initialize a database connection using credentials from environment variables
conn = Connect(
    host=os.environ.get(str("HOST")),
    port=os.environ.get("PORT"),
    database=os.environ.get(str("DATABASE")),
    username=os.environ.get(str("USER")),
    password=os.environ.get(str("PASS")),
)
