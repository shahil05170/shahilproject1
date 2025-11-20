from flask import Flask, jsonify
from flask_cors import CORS
import click

def create_app():
    app = Flask(__name__)
    from config import Config
    CORS(app)  # Enable CORS for all routes

    app.config.from_object(Config)

    from models import db
    db.init_app(app)

    with app.app_context():
        db.create_all()

    from routes.auth import auth_bp
    from routes.admin import admin_bp
    from routes.dashboard import dashboard_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

    @app.route('/')
    def index():
        return jsonify({'message': 'Backend is running!'})

    @app.cli.command("create-admin")
    @click.argument("username")
    @click.argument("email")
    @click.argument("password")
    def create_admin(username, email, password):
        """Creates a new admin user."""
        from models import User, db
        from werkzeug.security import generate_password_hash
        
        hashed_password = generate_password_hash(password, method='pbkdf2:sha256')
        new_admin = User(
            username=username,
            email=email,
            password=hashed_password,
            role='admin',
            status='approved'
        )
        db.session.add(new_admin)
        db.session.commit()
        print(f"Admin user {username} created successfully.")

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)
