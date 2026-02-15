# Smart Services Hub - Backend Setup

## Installation

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Install and start MongoDB locally or update MONGO_URI in .env

3. Seed the database:
```bash
python seed_data.py
```

4. Run the server:
```bash
python app.py
```

Server runs on http://localhost:5000

## API Endpoints

- GET /api/services - Get all services
- POST /api/orders - Create order
- GET /api/orders - Get all orders
- PUT /api/orders/<id> - Update order
- POST /api/users/register - Register user
- POST /api/users/login - Login user
