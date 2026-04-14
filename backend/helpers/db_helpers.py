from pydantic import BaseModel

class ChatHistory(BaseModel):
    """
    Pydantic model representing the structure of a chat history request.

    Attributes:
        title (str): The title or identifier of the chat session.
    """
    title: str

def escape_sql(value: str) -> str:
    """
    Escapes single quotes in a string to prevent SQL injection.

    Args:
        value (str): The input string to sanitize.

    Returns:
        str: The sanitized string with escaped single quotes.
    """
    return value.replace("'", "''") if isinstance(value, str) else value

def get_chat_query(chat_name):
    """
    Constructs a SQL query to retrieve chat history based on chat name.

    Args:
        chat_name (str): The name of the chat session to search for.

    Returns:
        str: A SQL SELECT query string.
    """
    query = f"""SELECT [query_id]
      ,[chat_name]
      ,[username]
      ,[query_text] as "user"
      ,[response] as model
      ,[model_name]
      ,[timestamp]
  FROM [LLMHistory].[dbo].[LLMInteractions] WHERE chat_name like '{chat_name}'"""
    return query

def get_insert_query(payload):
    """
    Constructs a SQL INSERT query to store a new chat interaction.

    Args:
        payload: An object containing chat interaction details.

    Returns:
        str: A SQL INSERT query string.
    """
    query = f"""
            INSERT INTO [LLMHistory].[dbo].[LLMInteractions]
            (chat_name, username, query_text, response, model_name, timestamp)
            VALUES
                    (
            '{escape_sql(payload.chat_name)}',
            '{escape_sql(payload.username)}',
            '{escape_sql(payload.user)}',
            '{escape_sql(payload.model)}',
            '{escape_sql(payload.model_name)}',
            GETDATE()
        );
        """
    return query

def get_chat_dictionaries(chat_name, conn):
    """
    Executes a query to fetch chat history and formats it as a list of dictionaries.

    Args:
        chat_name (str): The name of the chat session.
        conn: A database connection object with a run_query method.

    Returns:
        list: A list of dictionaries containing 'user' and 'model' messages.
    """
    chat_data_query = get_chat_query(chat_name)
    chat_data = conn.run_query(chat_data_query)
    history = []
    for _, row in chat_data.iterrows():
        history.append({
            "model": row["model"],
            "user": row["user"]
        })
    return history

def insert_chat_history(payload, conn):
    """
    Inserts a new chat interaction into the database.

    Args:
        payload: An object containing chat interaction details.
        conn: A database connection object with an execute_query method.

    Returns:
        bool: True if the query was executed successfully.
    """
    query = get_insert_query(payload)
    conn.execute_query(query)
    return True

def get_all_history(user_name, conn):
    """
    Retrieves the chat history for a given user from the database.

    Args:
        user_name (str): The username whose chat history is to be retrieved.
        conn: The database connection object with a 'run' method to execute SQL queries.

    Returns:
        list: A list of records containing chat history for the specified user.
    """
    query = f"""SELECT [chat_name]
      ,[query_text] as "user"
      ,[response] as model
      ,[model_name]
      ,[timestamp]
        FROM [LLMHistory].[dbo].[LLMInteractions] WHERE username like '{user_name}'"""
    chat_history = {}
    df = conn.run_query(query)
    df = df.sort_values(by='timestamp', ascending=False)

    for index, row in df.iterrows():
        chat_name = row['chat_name']
        
        if chat_name not in chat_history:
            chat_history[chat_name] = []
        
        chat_history[chat_name].append({
            'user': row['user'],
            'model': row['model'],
            'model_name': row['model_name'],
            'timestamp': row['timestamp']
        })

    return chat_history

def delete_chat_history(username, chat_title, conn):
    query = f"""
        DELETE FROM [LLMHistory].[dbo].[LLMInteractions]
        WHERE username = '{username}' AND chat_name = '{chat_title}'
    """
    conn.execute_query(query)
    return True
