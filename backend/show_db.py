import sqlite3

conn = sqlite3.connect('fraud_detection.db')
cursor = conn.cursor()

# Get all transactions
cursor.execute("SELECT * FROM transactions ORDER BY id DESC")
rows = cursor.fetchall()

print("\n" + "="*80)
print("📊 FRAUD DETECTION DATABASE - ALL TRANSACTIONS")
print("="*80)
print(f"{'ID':<5} {'Amount($)':<12} {'Merchant':<15} {'Result':<10} {'Confidence':<12} {'Date':<12} {'Time':<10}")
print("-"*80)

for row in rows:
    print(f"{row[0]:<5} ${row[1]:<11} {row[2]:<15} {row[6]:<10} {row[7]:<11}% {row[10]:<12} {row[9]:<10}")

print("-"*80)
print(f"✅ Total Transactions: {len(rows)}")
print(f"✅ Frauds Detected: {sum(1 for r in rows if r[6] == 'fraud')}")
print(f"✅ Safe Transactions: {sum(1 for r in rows if r[6] == 'safe')}")
print("="*80)

conn.close()