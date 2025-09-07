# FastAPI App Setup Guide

This guide will walk you through setting up and running your FastAPI application.

-----

## 1\. Create a Virtual Environment

It's recommended to use a virtual environment to manage your project dependencies. Choose the command below that corresponds to your operating system.

### Windows (PowerShell)

```bash
python -m venv venv
venv\Scripts\activate
```

### macOS / Linux

```bash
python -m venv venv
source venv/bin/activate
```

-----

## 2\. Install Dependencies

Once your virtual environment is active, install the required packages using `pip`.

```bash
pip install -r requirements.txt
```

-----

## 3\. Run FastAPI App

You can run the FastAPI application using Uvicorn. The `--reload` flag enables auto-reloading upon code changes, which is great for development.

```bash
uvicorn main:app --reload
```

-----

## 4\. Deactivate Virtual Environment

When you're finished working on the project, you can deactivate the virtual environment.

```bash
deactivate
```

-----

## Environment Variables

For the application to function correctly, you'll need to set up the following environment variables. It's common practice to use a `.env` file for this (e.g., using a library like `python-dotenv`).

```
MONGO_URI=your_mongodb_connection_string
DB_NAME=your_database_name
JWT_SECRET=a_strong_secret_key_for_jwt
JWT_ALGORITHM=HS256 # Or another algorithm like RS256
ACCESS_TOKEN_EXPIRE_MINUTES=30 # Or your desired token expiry time
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL_NAME=your_gemini_model_name # e.g., models/gemini-pro
OPENAI_API_KEY=your_openai_api_key
FRONTEND_URL=http://localhost:3000 # Or your frontend's URL
EMAIL_HOST=your_email_smtp_host
EMAIL_PORT=your_email_smtp_port
EMAIL_USER=your_email_username
EMAIL_PASS=your_email_password
SUPADATA_API_KEY=your_supadata_api_key
```

Make sure to replace the placeholder values with your actual credentials and configurations.