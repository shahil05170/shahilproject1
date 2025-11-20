# College Portal

This is a full-stack web application for a college portal.

## Features

- Student and Admin authentication.
- Students can report issues, order food, provide feedback, report lost and found items, and offer/request rides.
- Admins can manage students, issues, orders, feedback, and more.

## Project Structure

- The frontend is built with HTML, CSS, and vanilla JavaScript.
- The backend is a Flask REST API with a database.

## Prerequisites

- [Python 3.8+](https://www.python.org/downloads/)
- [Node.js](https://nodejs.org/en/) (optional, for frontend development)
- A database (PostgreSQL is recommended for production, SQLite for local development)

## Local Development Setup

### Backend

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-name>
    ```

2.  **Create and activate a virtual environment:**
    ```bash
    python -m venv .venv
    source .venv/bin/activate  # On Windows, use `.venv\Scripts\activate`
    ```

3.  **Install dependencies:**
    ```bash
    pip install -r backend/requirements.txt
    ```

4.  **Set up environment variables:**
    Create a `.env` file in the `backend` directory by copying the `.env.example` file:
    ```bash
    cp backend/.env.example backend/.env
    ```
    For local development, you can use SQLite. The `.env` file should look like this:
    ```
    SECRET_KEY=a-secret-key-that-is-long-and-random
    DATABASE_URL=sqlite:///college_portal.db
    ```
    Replace `a-secret-key-that-is-long-and-random` with a real secret key.

5.  **Create the database and an admin user:**
    The database tables will be created automatically when you run the app for the first time.
    To create an admin user, run the following command from the root directory:
    ```bash
    flask --app backend.app:create_app() create-admin <username> <email> <password>
    ```
    Replace `<username>`, `<email>`, and `<password>` with your desired admin credentials.

6.  **Run the backend server:**
    ```bash
    flask --app backend.app:create_app() run
    ```
    The backend will be running at `http://127.0.0.1:5000`.

### Frontend

1.  **Open `index.html` in your browser:**
    Simply open the `index.html` file in your web browser to use the application. The frontend is configured to connect to the backend running at `http://127.0.0.1:5000`.

## Deployment

### Backend on Render

1.  **Create a new Web Service on Render.**
2.  **Connect your Git repository.**
3.  **Set the following environment variables:**
    - `PYTHON_VERSION`: `3.10` (or your desired Python version)
    - `PIP_VERSION`: `23.2.1` (or your desired pip version)
    - `BUILD_COMMAND`: `pip install -r backend/requirements.txt`
    - `START_COMMAND`: `gunicorn "app:create_app()"`
    - `SECRET_KEY`: A long, random string.
    - `DATABASE_URL`: The connection string for your Render PostgreSQL database.

4.  **Create a new PostgreSQL database on Render.**
5.  **Copy the internal database URL and set it as the `DATABASE_URL` environment variable for your web service.**
6.  **Manually run the `create-admin` command in the Render shell to create an admin user.**

### Frontend on Netlify

1.  **Push your code to a Git repository (GitHub, GitLab, Bitbucket).**
2.  **Create a new site on Netlify and connect it to your repository.**
3.  **Set the build settings:**
    - **Build command:** (leave blank)
    - **Publish directory:** `.` (the root of your project)
4.  **In your `script.js`, `admin.js`, and `dashboard.js` files, change the `API_URL` to your Render backend URL.**
5.  **Deploy the site.**