import sqlite3
from database import DB_NAME

def get_model_performance_from_db():
    """Get real transaction data for reports"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    # Get all transactions
    cursor.execute('SELECT prediction, confidence, classifier_used FROM transactions')
    rows = cursor.fetchall()
    conn.close()
    
    if len(rows) == 0:
        return None
    
    # Calculate real performance based on actual predictions
    total = len(rows)
    frauds = sum(1 for r in rows if r[0] == 'fraud')
    safe = total - frauds
    
    # Average confidence
    avg_confidence = sum(r[1] for r in rows) / total
    
    return {
        'total_transactions': total,
        'frauds_detected': frauds,
        'safe_transactions': safe,
        'avg_confidence': round(avg_confidence, 2),
        'fraud_percentage': round((frauds/total)*100, 2)
    }

def get_daily_stats():
    """Get daily transaction statistics"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT DATE(transaction_time), COUNT(*), 
               SUM(CASE WHEN prediction = 'fraud' THEN 1 ELSE 0 END)
        FROM transactions 
        GROUP BY DATE(transaction_time)
        ORDER BY DATE(transaction_time) DESC
        LIMIT 7
    ''')
    
    rows = cursor.fetchall()
    conn.close()
    
    daily_stats = []
    for row in rows:
        daily_stats.append({
            'date': row[0],
            'total': row[1],
            'frauds': row[2]
        })
    
    return daily_stats