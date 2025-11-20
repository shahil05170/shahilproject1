### Backend Deployment on Render

1.  **Create a new Web Service on Render:** Go to Render.com and create a new Web Service. Connect it to your Git repository (after you've pushed your code).
2.  **Set Environment Variables:** In your Render service settings, set the following environment variables:
    - `PYTHON_VERSION`: `3.10` (or your desired Python version)
    - `PIP_VERSION`: `23.2.1` (or your desired pip version)
    - `BUILD_COMMAND`: `pip install -r backend/requirements.txt`
    - `START_COMMAND`: `gunicorn --chdir backend run:app`
    - `SECRET_KEY`: A long, random string (you can generate one online). This should be kept secret.
3.  **Create a PostgreSQL Database on Render:** Create a new PostgreSQL database service on Render.
4.  **Connect Database to Web Service:** Copy the internal database URL from your PostgreSQL service and set it as the `DATABASE_URL` environment variable for your web service.
5.  **Create an Admin User:** After your web service is deployed and running, use Render's shell to manually run the `create-admin` command. For example: `python -m flask --app app:create_app create-admin <username> <email> <password>` (make sure you are in the 'backend' directory in the shell, or adjust the `--app` path accordingly).

### Frontend Deployment on Netlify

1.  **Push your code to a Git repository (GitHub, GitLab, Bitbucket).**
2.  **Create a new site on Netlify and connect it to your repository.**
3.  **Set the build settings:**
    - **Build command:** (leave blank)
    - **Publish directory:** `.` (the root of your project)
4.  **Important: Update `API_URL` in Frontend JavaScript:**
    - Before deploying your frontend, you MUST update the `API_URL` variable in `script.js`, `admin.js`, and `dashboard.js` to point to your deployed Render backend URL.
    - Example: `const API_URL = 'https://your-backend-service.onrender.com/api';`
5.  **Deploy the site.**