import time
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, scoped_session
from sqlalchemy.exc import OperationalError
import pandas as pd


class Connect:
    """_summary_
    """
    def __init__(self, host, port, database, username, password):
        self.host = host
        self.port = port
        self.database = database
        self.username = username
        self.password = password
        self.retry_count = 3
        self.retry_interval = 1
        self.Session = self.establish_connection()

    def establish_connection(self):
        """_summary_

        Returns:
            _type_: _description_
        """
        db_url = f"mssql+pymssql://{self.username}:{self.password}@{self.host}:{self.port}/{self.database}"
        # Example pool_size and max_overflow values
        engine = create_engine(db_url, pool_size=20, max_overflow=10)
        return scoped_session(sessionmaker(bind=engine))

    def run_query(self, query):
        """_summary_

        Args:
            query (_type_): _description_

        Raises:
            RuntimeError: _description_

        Returns:
            _type_: _description_
        """
        retry = 0
        while retry < self.retry_count:
            try:
                with self.Session() as session:
                    result = pd.read_sql(query, session.connection())

                    return result
            except OperationalError:
                retry += 1
                print(
                    f"Connection failed. Retrying... ({retry}/{self.retry_count})")
                time.sleep(self.retry_interval)

        raise RuntimeError(
            "Failed to establish a connection. Maximum retry limit reached.")
    
    def execute_query(self, query):
        """
        Executes the given DML SQL query.

        Args:
        query (str): The SQL query string to execute.

        Returns:
        None

        Raises:
        RuntimeError: If the connection fails after the maximum number of retries.
        """

        retry = 0

        while retry < self.retry_count:
            try:
                # Use the session to run the query
                with self.Session() as session:
                    # Execute the query directly
                    session.execute(text(query))
                    session.commit()  # Commit the transaction
                    session.close()
                    return  # Exit the function after successful execution

            except OperationalError:
                retry += 1  # Increment retry count
                print(f"Connection failed. Retrying... ({retry}/{self.retry_count})")
                time.sleep(self.retry_interval)  # Wait before retrying

            # If maximum retry limit is reached, raise an exception
            raise RuntimeError(
            "Failed to establish a connection. Maximum retry limit reached."
            )