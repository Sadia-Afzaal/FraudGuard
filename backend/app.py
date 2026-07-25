from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from ml_model import ml_model
from datetime import datetime
from database import save_transaction, get_all_transactions, get_statistics
from reports_data import get_model_performance_from_db, get_daily_stats
import io
import csv

app = Flask(__name__)
CORS(app)

# Train all 5 ML models on startup
print("🚀 Initializing 5 ML Classifiers...")
model_performance = ml_model.train()

# Store alerts in memory
alerts_list = []

# Create initial welcome alert
welcome_alert = {
    'id': 1,
    'type': 'success',
    'title': 'Welcome to FraudGuard!',
    'message': 'Your account is now protected by 5 AI fraud detection models.',
    'time': datetime.now().strftime("%H:%M:%S"),
    'date': datetime.now().strftime("%Y-%m-%d"),
    'read': False
}
alerts_list.append(welcome_alert)

def create_fraud_alert(amount, merchant_type, prediction):
    """Create a new alert when fraud is detected"""
    alert = {
        'id': len(alerts_list) + 1,
        'type': 'blocked',
        'title': '🚨 Fraud Alert!',
        'message': f'A suspicious transaction of ${amount} at {merchant_type} was blocked automatically.',
        'time': datetime.now().strftime("%H:%M:%S"),
        'date': datetime.now().strftime("%Y-%m-%d"),
        'read': False
    }
    alerts_list.insert(0, alert)
    return alert

@app.route('/')
def home():
    return jsonify({
        'message': 'FraudGuard AI ML Backend with 5 Classifiers!',
        'status': 'active',
        'best_model': ml_model.best_model_name,
        'models_trained': list(ml_model.models.keys())
    })

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    
    amount = float(data.get('amount', 0))
    merchant_type = data.get('merchant_type', 'online')
    time_of_day = data.get('time_of_day', 'daytime')
    location = data.get('location', 'local')
    frequency = data.get('frequency', 'normal')
    
    result = ml_model.predict(amount, merchant_type, time_of_day, location, frequency)
    
    # Save to DATABASE
    save_transaction(
        amount=amount,
        merchant_type=merchant_type,
        time_of_day=time_of_day,
        location=location,
        frequency=frequency,
        prediction=result['prediction'],
        confidence=result['confidence'],
        classifier_used=result['classifier_used']
    )
    
    # Create alert if fraud detected
    if result['prediction'] == 'fraud':
        create_fraud_alert(amount, merchant_type, result['prediction'])
    
    return jsonify(result)

@app.route('/models', methods=['GET'])
def get_models():
    """Get all 5 model performance metrics"""
    return jsonify({
        'best_model': ml_model.best_model_name,
        'performance': ml_model.model_performance
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'classifiers_loaded': len(ml_model.models),
        'classifiers': list(ml_model.models.keys()),
        'best_model': ml_model.best_model_name
    })

@app.route('/dashboard-stats', methods=['GET'])
def dashboard_stats():
    stats = get_statistics()
    
    return jsonify({
        'total_checked': stats['total'],
        'frauds_detected': stats['frauds'],
        'money_saved': stats['money_saved'],
        'best_model': ml_model.best_model_name,
        'accuracy': ml_model.model_performance[ml_model.best_model_name]['accuracy']
    })

@app.route('/predictions-history', methods=['GET'])
def predictions_history():
    """Get all prediction history from database"""
    transactions = get_all_transactions()
    return jsonify({
        'total': len(transactions),
        'transactions': transactions
    })

@app.route('/real-stats', methods=['GET'])
def real_stats():
    """Get real transaction statistics from database"""
    stats = get_model_performance_from_db()
    if stats:
        return jsonify(stats)
    return jsonify({'total_transactions': 0, 'frauds_detected': 0, 'message': 'No transactions yet'})

@app.route('/generate-pdf', methods=['GET'])
def generate_pdf():
    """Generate PDF report of all transactions"""
    from reportlab.lib.pagesizes import landscape, letter
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
    from reportlab.lib import colors
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    import io
    from flask import send_file
    
    # Get all transactions from database
    transactions = get_all_transactions()
    
    # Create PDF in memory
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(letter))
    elements = []
    
    # Title
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#6c5ce7'),
        alignment=1
    )
    elements.append(Paragraph("FraudGuard - Transaction Report", title_style))
    elements.append(Spacer(1, 20))
    
    # Date
    elements.append(Paragraph(f"Generated on: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", styles['Normal']))
    elements.append(Spacer(1, 20))
    
    # Summary
    total = len(transactions)
    frauds = sum(1 for t in transactions if t['prediction'] == 'fraud')
    safe = total - frauds
    money_saved = sum(t['amount'] for t in transactions if t['prediction'] == 'fraud')
    
    summary_data = [
        ['Total Transactions', 'Fraud Detected', 'Safe Transactions', 'Money Saved'],
        [str(total), str(frauds), str(safe), f"${round(money_saved, 2)}"]
    ]
    summary_table = Table(summary_data, colWidths=[120, 120, 120, 120])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6c5ce7')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ]))
    elements.append(summary_table)
    elements.append(Spacer(1, 20))
    
    # Transactions table
    if transactions:
        table_data = [['ID', 'Amount($)', 'Merchant', 'Time', 'Location', 'Frequency', 'Result', 'Confidence', 'Date/Time']]
        for t in transactions:
            table_data.append([
                str(t['id']),
                str(t['amount']),
                t['merchant_type'],
                t['time_of_day'],
                t['location'],
                t['frequency'],
                t['prediction'].upper(),
                f"{t['confidence']}%",
                t['transaction_time']
            ])
        
        transaction_table = Table(table_data, colWidths=[35, 50, 70, 55, 65, 65, 50, 55, 100])
        transaction_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6c5ce7')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
        ]))
        elements.append(transaction_table)
    else:
        elements.append(Paragraph("No transactions found in database.", styles['Normal']))
    
    # Build PDF
    doc.build(elements)
    buffer.seek(0)
    
    return send_file(buffer, as_attachment=True, download_name='fraud_report.pdf', mimetype='application/pdf')

@app.route('/weekly-stats', methods=['GET'])
def weekly_stats():
    """Get weekly transaction statistics from database"""
    from database import get_weekly_transactions
    weekly_data = get_weekly_transactions()
    return jsonify(weekly_data)

@app.route('/export-csv', methods=['GET'])
def export_csv():
    transactions = get_all_transactions()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write headers
    writer.writerow(['ID', 'Amount ($)', 'Merchant Type', 'Time of Day', 'Location', 'Frequency', 'ML Result', 'Confidence (%)', 'Classifier Used', 'Transaction Date', 'Transaction Time'])
    
    # Write data rows
    for t in transactions:
        writer.writerow([
            t['id'],
            t['amount'],
            t['merchant_type'],
            t['time_of_day'],
            t['location'],
            t['frequency'],
            t['prediction'].upper(),
            t['confidence'],
            t['classifier_used'],
            t.get('transaction_date', '-'),
            t['transaction_time']
        ])
    
    output.seek(0)
    
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8-sig')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=f'transactions_export_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
    )

@app.route('/alerts', methods=['GET'])
def get_alerts():
    """Get all alerts"""
    return jsonify({
        'alerts': alerts_list,
        'unread_count': sum(1 for a in alerts_list if not a['read'])
    })

@app.route('/alerts/mark-read', methods=['POST'])
def mark_alert_read():
    data = request.json
    alert_id = data.get('alert_id')
    for alert in alerts_list:
        if alert['id'] == alert_id:
            alert['read'] = True
            break
    return jsonify({'success': True})

@app.route('/alerts/mark-all-read', methods=['POST'])
def mark_all_alerts_read():
    for alert in alerts_list:
        alert['read'] = True
    return jsonify({'success': True})

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🔐 FraudGuard - 5 Classifier ML System")
    print("="*60)
    print(f"📍 Server: http://localhost:5000")
    print(f"🏆 Best Model: {ml_model.best_model_name}")
    print("📡 Endpoints:")
    print("   POST /predict - ML Fraud Detection")
    print("   GET  /models  - All Model Performance")
    print("   GET  /health  - Server Status")
    print("   GET  /dashboard-stats - Dashboard Statistics")
    print("   GET  /predictions-history - My Payments History")
    print("   GET  /real-stats - Real Transaction Statistics")
    print("   GET  /generate-pdf - Download PDF Report")
    print("   GET  /export-csv - Download CSV Report")
    print("   GET  /alerts - Get Alerts")
    print("="*60 + "\n")
    app.run(debug=True, port=5000)