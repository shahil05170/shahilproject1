from flask import Blueprint, jsonify, request
from models import db, User, Issue, Order, Feedback, LostFoundItem, Ride

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/pending-signups', methods=['GET'])
def get_pending_signups():
    pending_users = User.query.filter_by(status='pending').all()
    return jsonify([{'id': u.id, 'username': u.username, 'email': u.email} for u in pending_users])

@admin_bp.route('/approve-signup/<int:user_id>', methods=['POST'])
def approve_signup(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    user.status = 'approved'
    db.session.commit()
    return jsonify({'message': 'User approved successfully'})

@admin_bp.route('/reject-signup/<int:user_id>', methods=['POST'])
def reject_signup(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User rejected successfully'})

@admin_bp.route('/students', methods=['GET'])
def get_students():
    students = User.query.filter_by(role='student').all()
    return jsonify([{'id': s.id, 'username': s.username, 'email': s.email, 'status': s.status} for s in students])

@admin_bp.route('/block-student/<int:user_id>', methods=['POST'])
def block_student(user_id):
    student = User.query.get(user_id)
    if not student or student.role != 'student':
        return jsonify({'error': 'Student not found'}), 404
    student.status = 'blocked'
    db.session.commit()
    return jsonify({'message': 'Student blocked successfully'})

@admin_bp.route('/issues', methods=['GET'])
def get_issues():
    issues = Issue.query.all()
    return jsonify([{'id': i.id, 'student_id': i.student_id, 'category': i.category, 'description': i.description, 'status': i.status} for i in issues])

@admin_bp.route('/update-issue-status/<int:issue_id>', methods=['POST'])
def update_issue_status(issue_id):
    issue = Issue.query.get(issue_id)
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404
    data = request.get_json()
    if not data or not data.get('status'):
        return jsonify({'error': 'Missing status'}), 400
    issue.status = data['status']
    db.session.commit()
    return jsonify({'message': 'Issue status updated successfully'})

@admin_bp.route('/orders', methods=['GET'])
def get_orders():
    orders = Order.query.all()
    return jsonify([{'id': o.id, 'student_id': o.student_id, 'item': o.item, 'quantity': o.quantity, 'status': o.status} for o in orders])

@admin_bp.route('/update-order-status/<int:order_id>', methods=['POST'])
def update_order_status(order_id):
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    data = request.get_json()
    if not data or not data.get('status'):
        return jsonify({'error': 'Missing status'}), 400
    order.status = data['status']
    db.session.commit()
    return jsonify({'message': 'Order status updated successfully'})

@admin_bp.route('/feedback', methods=['GET'])
def get_feedback():
    feedback = Feedback.query.all()
    return jsonify([{'id': f.id, 'student_id': f.student_id, 'feedback_text': f.feedback_text} for f in feedback])

@admin_bp.route('/lost-found', methods=['GET'])
def get_lost_found():
    items = LostFoundItem.query.all()
    return jsonify([{'id': item.id, 'student_id': item.student_id, 'item_name': item.item_name, 'description': item.description, 'status': item.status} for item in items])

@admin_bp.route('/transport', methods=['GET'])
def get_transport():
    rides = Ride.query.all()
    return jsonify([{'id': r.id, 'student_id': r.student_id, 'destination': r.destination, 'time': r.time, 'role': r.role} for r in rides])

@admin_bp.route('/issues/<int:issue_id>', methods=['DELETE'])
def delete_issue(issue_id):
    issue = Issue.query.get(issue_id)
    if not issue:
        return jsonify({'error': 'Issue not found'}), 404
    db.session.delete(issue)
    db.session.commit()
    return jsonify({'message': 'Issue deleted successfully'})

@admin_bp.route('/unblock-student/<int:user_id>', methods=['POST'])
def unblock_student(user_id):
    student = User.query.get(user_id)
    if not student or student.role != 'student':
        return jsonify({'error': 'Student not found'}), 404
    student.status = 'approved'
    db.session.commit()
    return jsonify({'message': 'Student unblocked successfully'})

@admin_bp.route('/students/<int:user_id>', methods=['DELETE'])
def delete_student(user_id):
    student = User.query.get(user_id)
    if not student or student.role != 'student':
        return jsonify({'error': 'Student not found'}), 404
    db.session.delete(student)
    db.session.commit()
    return jsonify({'message': 'Student deleted successfully'})

@admin_bp.route('/lost-found/<int:item_id>', methods=['DELETE'])
def delete_lost_found_item(item_id):
    item = LostFoundItem.query.get(item_id)
    if not item:
        return jsonify({'error': 'Item not found'}), 404
    db.session.delete(item)
    db.session.commit()
    return jsonify({'message': 'Item deleted successfully'})
