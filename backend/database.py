import sqlite3
from datetime import datetime, timedelta

DB_NAME = 'fraud_detection.db'

def create_table():
    """Create transactions table if it doesn't exist"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            amount REAL,
            merchant_type TEXT,
            time_of_day TEXT,
            location TEXT,
            frequency TEXT,
            prediction TEXT,
            confidence REAL,
            classifier_used TEXT,
            transaction_time TEXT,
            transaction_date TEXT
        )
    ''')
    
    conn.commit()
    conn.close()
    print("✅ Database table created successfully!")

def save_transaction(amount, merchant_type, time_of_day, location, frequency, prediction, confidence, classifier_used):
    """Save a transaction to database with proper date"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Get current local time
    now = datetime.now()
    current_time = now.strftime("%H:%M:%S")
    current_date = now.strftime("%Y-%m-%d")
    current_day = now.strftime("%A")  # Monday, Tuesday, etc.
    
    cursor.execute('''
        INSERT INTO transactions (amount, merchant_type, time_of_day, location, frequency, prediction, confidence, classifier_used, transaction_time, transaction_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', (amount, merchant_type, time_of_day, location, frequency, prediction, confidence, classifier_used, current_time, current_date))
    
    conn.commit()
    conn.close()
    print(f"✅ Transaction saved - Date: {current_date}, Time: {current_time}, Day: {current_day}")

def get_all_transactions():
    """Get all transactions from database"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM transactions ORDER BY id DESC')
    rows = cursor.fetchall()
    
    conn.close()
    
    transactions = []
    for row in rows:
        transactions.append({
            'id': row[0],
            'amount': row[1],
            'merchant_type': row[2],
            'time_of_day': row[3],
            'location': row[4],
            'frequency': row[5],
            'prediction': row[6],  # 'safe' or 'fraud'
            'confidence': row[7],
            'classifier_used': row[8],
            'transaction_time': row[9],  # time only
            'transaction_date': row[10]   # date only
        })
    
    return transactions

def get_statistics():
    """Get statistics from database"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Total transactions
    cursor.execute('SELECT COUNT(*) FROM transactions')
    total = cursor.fetchone()[0]
    
    # Fraud transactions
    cursor.execute('SELECT COUNT(*) FROM transactions WHERE prediction = "fraud"')
    frauds = cursor.fetchone()[0]
    
    # Safe transactions
    cursor.execute('SELECT COUNT(*) FROM transactions WHERE prediction = "safe"')
    safe = cursor.fetchone()[0]
    
    # Money saved (sum of fraud amounts)
    cursor.execute('SELECT SUM(amount) FROM transactions WHERE prediction = "fraud"')
    money_saved = cursor.fetchone()[0] or 0
    
    conn.close()
    
    return {
        'total': total,
        'frauds': frauds,
        'safe': safe,
        'money_saved': round(money_saved, 2)
    }

def get_weekly_transactions():
    """Get last 7 days transaction counts - Sunday to Saturday order"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Get today's date
    today = datetime.now().date()
    
    # Define the order of days (Sunday to Saturday)
    days_in_order = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    
    weekly_data = []
    
    # For each day in order, find the corresponding date
    # First, find the most recent Sunday
    days_since_sunday = today.weekday() + 1  # Monday=0, so Sunday=6
    if days_since_sunday == 7:
        days_since_sunday = 0
    last_sunday = today - timedelta(days=days_since_sunday)
    
    # Loop through each day from Sunday to Saturday
    for i, day_name in enumerate(days_in_order):
        target_date = last_sunday + timedelta(days=i)
        date_str = target_date.strftime('%Y-%m-%d')
        
        # Query transactions for this specific date
        cursor.execute('''
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN prediction = 'fraud' THEN 1 ELSE 0 END) as frauds,
                SUM(CASE WHEN prediction = 'safe' THEN 1 ELSE 0 END) as safe
            FROM transactions 
            WHERE transaction_date = ?
        ''', (date_str,))
        
        row = cursor.fetchone()
        total = row[0] if row[0] else 0
        frauds = row[1] if row[1] else 0
        safe_count = row[2] if row[2] else 0
        
        weekly_data.append({
            'day': day_name,
            'safe': safe_count,
            'blocked': frauds,
            'date': date_str,
            'total': total
        })
    
    conn.close()
    return weekly_data

# Create table when this file is imported
create_table()