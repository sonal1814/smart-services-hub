import sqlite3

conn = sqlite3.connect('smart_services.db')
c = conn.cursor()

c.execute('''CREATE TABLE IF NOT EXISTS users
             (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, password TEXT, role TEXT DEFAULT 'user')''')

c.execute('''CREATE TABLE IF NOT EXISTS orders
             (id TEXT PRIMARY KEY, customer TEXT, service TEXT, date TEXT, time TEXT,
              total INTEGER, tax INTEGER, grandTotal INTEGER, paymentMethod TEXT,
              paymentStatus TEXT, status TEXT, address TEXT, mobile TEXT, createdAt TEXT)''')

c.execute('''CREATE TABLE IF NOT EXISTS services
             (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER,
              rating REAL, reviews INTEGER)''')

services = [
    ('Home Cleaning', 'Cleaning', 500, 4.5, 120),
    ('Deep Cleaning', 'Cleaning', 1200, 4.7, 95),
    ('Kitchen Cleaning', 'Cleaning', 700, 4.6, 80),
    ('Leak Repair', 'Plumbing', 400, 4.4, 60),
    ('Pipe Installation', 'Plumbing', 900, 4.5, 70),
    ('Water Heater Repair', 'Plumbing', 1500, 4.6, 55),
    ('Fan Installation', 'Electrical', 600, 4.7, 110),
    ('Wiring Service', 'Electrical', 1000, 4.5, 90),
    ('AC Repair', 'Electrical', 2000, 4.6, 85)
]

c.executemany('INSERT OR IGNORE INTO services (name, category, price, rating, reviews) VALUES (?,?,?,?,?)', services)

conn.commit()
conn.close()
print('Database initialized successfully!')
