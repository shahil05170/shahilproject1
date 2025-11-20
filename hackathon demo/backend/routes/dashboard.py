from flask import Blueprint, jsonify, request
from models import db, User, Issue, Order, Feedback, LostFoundItem, Ride, Passenger

dashboard_bp = Blueprint('dashboard', __name__)

# IMPORTANT: In a real-world application, user identification should be handled
# using a secure method like session management or JWTs, not by passing a
# user_id in the request body.

@dashboard_bp.route('/issues', methods=['POST'])
def submit_issue():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('category') or not data.get('description'):
        return jsonify({'error': 'Missing data'}), 400
    
    new_issue = Issue(
        student_id=data['student_id'],
        category=data['category'],
        description=data['description'],
        status='pending'
    )
    db.session.add(new_issue)
    db.session.commit()
    return jsonify({'message': 'Issue submitted successfully'}), 201

@dashboard_bp.route('/cafeteria/orders', methods=['GET'])
def get_user_orders():
    student_id = request.args.get('student_id')
    if not student_id:
        return jsonify({'error': 'Missing student_id'}), 400
    orders = Order.query.filter_by(student_id=student_id).all()
    return jsonify([{'id': o.id, 'item': o.item, 'quantity': o.quantity, 'status': o.status} for o in orders])

@dashboard_bp.route('/cafeteria/order', methods=['POST'])
def place_order():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('item') or not data.get('quantity'):
        return jsonify({'error': 'Missing data'}), 400
    
    new_order = Order(
        student_id=data['student_id'],
        item=data['item'],
        quantity=data['quantity'],
        status='pending'
    )
    db.session.add(new_order)
    db.session.commit()
    return jsonify({'message': 'Order placed successfully'}), 201

@dashboard_bp.route('/feedback', methods=['POST'])
def submit_feedback():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('feedback_text'):
        return jsonify({'error': 'Missing data'}), 400
    
    new_feedback = Feedback(
        student_id=data['student_id'],
        feedback_text=data['feedback_text']
    )
    db.session.add(new_feedback)
    db.session.commit()
    return jsonify({'message': 'Feedback submitted successfully'}), 201

@dashboard_bp.route('/lost-found', methods=['GET'])
def get_all_lost_found():
    items = LostFoundItem.query.all()
    return jsonify([{'id': item.id, 'student_id': item.student_id, 'item_name': item.item_name, 'description': item.description, 'status': item.status} for item in items])

@dashboard_bp.route('/lost-found', methods=['POST'])
def report_lost_found():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('item_name') or not data.get('description') or not data.get('status'):
        return jsonify({'error': 'Missing data'}), 400
        
    new_item = LostFoundItem(
        student_id=data['student_id'],
        item_name=data['item_name'],
        description=data['description'],
        status=data['status']
    )
    db.session.add(new_item)
    db.session.commit()
    return jsonify({'message': 'Item reported successfully'}), 201

@dashboard_bp.route('/transport/rides', methods=['GET'])
def get_rides():
    rides = Ride.query.all()
    return jsonify([{'id': r.id, 'student_id': r.student_id, 'destination': r.destination, 'time': r.time, 'role': r.role} for r in rides])

@dashboard_bp.route('/transport/offer-ride', methods=['POST'])
def offer_ride():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('destination') or not data.get('time'):
        return jsonify({'error': 'Missing data'}), 400
        
    new_ride = Ride(
        student_id=data['student_id'],
        destination=data['destination'],
        time=data['time'],
        role='driver'
    )
    db.session.add(new_ride)
    db.session.commit()
    return jsonify({'message': 'Ride offered successfully'}), 201

@dashboard_bp.route('/transport/request-ride', methods=['POST'])
def request_ride():
    data = request.get_json()
    if not data or not data.get('student_id') or not data.get('destination') or not data.get('time'):
        return jsonify({'error': 'Missing data'}), 400
        
    new_ride = Ride(
        student_id=data['student_id'],
        destination=data['destination'],
        time=data['time'],
        role='passenger'
    )
    db.session.add(new_ride)
    db.session.commit()
    return jsonify({'message': 'Ride requested successfully'}), 201

@dashboard_bp.route('/transport/book-ride/<int:ride_id>', methods=['POST'])
def book_ride(ride_id):
    data = request.get_json()
    if not data or not data.get('student_id'):
        return jsonify({'error': 'Missing student_id'}), 400

    ride = Ride.query.get(ride_id)
    if not ride:
        return jsonify({'error': 'Ride not found'}), 404

    if ride.available_seats <= 0:
        return jsonify({'error': 'No seats available'}), 400

    ride.available_seats -= 1
    
    new_passenger = Passenger(
        ride_id=ride.id,
        student_id=data['student_id']
    )
    db.session.add(new_passenger)
    db.session.commit()

    return jsonify({'message': 'Ride booked successfully'}), 200
