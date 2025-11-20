from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    if not data or not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing data'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'User with this email already exists'}), 409

    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'User with this username already exists'}), 409

    hashed_password = generate_password_hash(data['password'], method='pbkdf2:sha256')
    new_user = User(
        username=data['username'],
        email=data['email'],
        password=hashed_password,
        role='student',
        status='pending'
    )
    db.session.add(new_user)
    db.session.commit()

    return jsonify({'message': 'Signup request sent successfully. Waiting for admin approval.'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing data'}), 400

    user = User.query.filter_by(email=data['email']).first()

    if not user or not check_password_hash(user.password, data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    if user.status == 'pending':
        return jsonify({'error': 'Your account is pending approval'}), 401

    if user.status == 'blocked':
        return jsonify({'error': 'Your account has been blocked'}), 401

    return jsonify({'message': 'Login successful', 'username': user.username, 'id': user.id}), 200

@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing data'}), 400

    user = User.query.filter_by(email=data['email']).first()

    if not user or not check_password_hash(user.password, data['password']) or user.role != 'admin':
        return jsonify({'error': 'Invalid credentials or not an admin'}), 401

    return jsonify({'message': 'Admin login successful', 'username': user.username}), 200
