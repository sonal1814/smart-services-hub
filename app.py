from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

def get_db():
    conn = sqlite3.connect('smart_services.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/api/services', methods=['GET'])
def get_services():
    conn = get_db()
    services = [dict(row) for row in conn.execute('SELECT * FROM services').fetchall()]
    conn.close()
    return jsonify(services)

@app.route('/api/orders', methods=['POST'])
def create_order():
    try:
        data = request.json
        logger.info(f"Creating order: {data.get('id')} for customer: {data.get('customer')}")
        conn = get_db()
        conn.execute('''INSERT INTO orders (id, customer, service, date, time, total, tax, grandTotal,
                        paymentMethod, paymentStatus, status, address, mobile, createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)''',
                     (data['id'], data['customer'], data['service'], data['date'], data['time'],
                      data['total'], data['tax'], data['grandTotal'], data['paymentMethod'],
                      data['paymentStatus'], data['status'], data.get('address', ''), data.get('mobile', ''), datetime.now().isoformat()))
        conn.commit()
        conn.close()
        logger.info(f"Order {data['id']} created successfully")
        return jsonify({'id': data['id'], 'message': 'Order created'}), 201
    except Exception as e:
        logger.error(f"Error creating order: {str(e)}")
        return jsonify({'error': 'Failed to create order'}), 500

@app.route('/api/orders', methods=['GET'])
def get_orders():
    try:
        conn = get_db()
        orders = [dict(row) for row in conn.execute('SELECT * FROM orders ORDER BY createdAt DESC').fetchall()]
        conn.close()
        logger.info(f"Fetched {len(orders)} orders from database")
        return jsonify(orders)
    except Exception as e:
        logger.error(f"Error fetching orders: {str(e)}")
        return jsonify({'error': 'Failed to fetch orders'}), 500

@app.route('/api/orders/<order_id>', methods=['PUT'])
def update_order(order_id):
    data = request.json
    conn = get_db()
    conn.execute('UPDATE orders SET status=? WHERE id=?', (data.get('status'), order_id))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Order updated'})

@app.route('/api/users/register', methods=['POST'])
def register():
    data = request.json
    
    # Validate password length
    if len(data.get('password', '')) < 8:
        return jsonify({'error': 'Password must be at least 8 characters long'}), 400
    
    conn = get_db()
    try:
        conn.execute('INSERT INTO users (name, email, password) VALUES (?,?,?)',
                     (data['name'], data['email'], data['password']))
        conn.commit()
        conn.close()
        return jsonify({'message': 'User registered'}), 201
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'Email exists'}), 400

@app.route('/api/users/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email', '')
    password = data.get('password', '')
    
    # Check for hardcoded admin credentials
    if email == 'sshadmin' and password == 'admin@ssh':
        return jsonify({'name': 'Admin', 'email': 'sshadmin', 'role': 'admin'})
    
    conn = get_db()
    user = conn.execute('SELECT name, email, role FROM users WHERE email=? AND password=?',
                        (email, password)).fetchone()
    conn.close()
    if user:
        return jsonify(dict(user))
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/users/check-admin', methods=['POST'])
def check_admin():
    data = request.json
    conn = get_db()
    user = conn.execute('SELECT role FROM users WHERE email=? AND password=?',
                        (data['email'], data['password'])).fetchone()
    conn.close()
    if user and user['role'] == 'admin':
        return jsonify({'isAdmin': True})
    return jsonify({'isAdmin': False}), 403

if __name__ == '__main__':
    app.run(debug=True, port=5000)
