from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

client = MongoClient(os.getenv('MONGO_URI'))
db = client.smart_services_hub

services = [
    {'name': 'Home Cleaning', 'category': 'Cleaning', 'price': 500, 'rating': 4.5, 'reviews': 120},
    {'name': 'Deep Cleaning', 'category': 'Cleaning', 'price': 1200, 'rating': 4.7, 'reviews': 95},
    {'name': 'Kitchen Cleaning', 'category': 'Cleaning', 'price': 700, 'rating': 4.6, 'reviews': 80},
    {'name': 'Leak Repair', 'category': 'Plumbing', 'price': 400, 'rating': 4.4, 'reviews': 60},
    {'name': 'Pipe Installation', 'category': 'Plumbing', 'price': 900, 'rating': 4.5, 'reviews': 70},
    {'name': 'Water Heater Repair', 'category': 'Plumbing', 'price': 1500, 'rating': 4.6, 'reviews': 55},
    {'name': 'Fan Installation', 'category': 'Electrical', 'price': 600, 'rating': 4.7, 'reviews': 110},
    {'name': 'Wiring Service', 'category': 'Electrical', 'price': 1000, 'rating': 4.5, 'reviews': 90},
    {'name': 'AC Repair', 'category': 'Electrical', 'price': 2000, 'rating': 4.6, 'reviews': 85}
]

db.services.delete_many({})
db.services.insert_many(services)
print('Database seeded successfully!')
