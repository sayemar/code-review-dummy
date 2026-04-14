# Use an official Python runtime
FROM python:3.12-slim

# Set working directory inside the container
WORKDIR /conversai

# Copy dependency file and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt


# Copy .env file into the working directory
COPY .env .env

# Copy the rest of the application files
COPY . .

# Expose Flask’s default port
EXPOSE 5006

# Run Flask application
CMD ["uvicorn", "backend_app:app", "--host", "0.0.0.0", "--port", "5006"]


