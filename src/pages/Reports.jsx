import { useState, useEffect } from "react";

export default function Reports() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all transactions from database
    fetch('http://localhost:5000/predictions-history')
      .then(res => res.json())
      .then(data => {
        setTransactions(data.transactions);
        setLoading(false);
      })
      .catch(err => {
        console.log("Error fetching data");
        setLoading(false);
      });
  }, []);

  // Calculate statistics
  const total = transactions.length;
  const frauds = transactions.filter(t => t.prediction === 'fraud').length;
  const safe = total - frauds;
  const moneySaved = transactions.filter(t => t.prediction === 'fraud').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports 📊</h1>
          <p className="page-sub">Download your transaction history report</p>
        </div>
      </div>

      {/* Report Download Card */}
      <div className="card" style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
        <h2 className="card-title" style={{ marginBottom: 8 }}>Download Transaction Report</h2>
        <p className="card-desc" style={{ marginBottom: 20 }}>
          Get a complete PDF report of all your transactions including fraud detection results
        </p>
        <button 
          className="check-btn" 
          style={{ width: "auto", padding: "12px 30px", background: "#e74c3c" }}
          onClick={() => window.open('http://localhost:5000/generate-pdf', '_blank')}
        >
          📥 Download PDF Report
        </button>
      </div>

      {/* Transaction Summary - Added margin-bottom for spacing */}
      {total > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="card-title" style={{ marginBottom: 16 }}>📊 Your Transaction Summary</h2>
          <div className="metrics-grid" style={{ marginBottom: 0 }}>
            <div className="metric-card" style={{ background: "#e8f4fd" }}>
              <div className="metric-icon" style={{ background: "#1a73e8", color: "white" }}>💰</div>
              <div className="metric-body">
                <div className="metric-label">Total Transactions</div>
                <div className="metric-value">{total}</div>
              </div>
            </div>
            <div className="metric-card" style={{ background: "#d4edda" }}>
              <div className="metric-icon" style={{ background: "#28a745", color: "white" }}>✅</div>
              <div className="metric-body">
                <div className="metric-label">Safe Transactions</div>
                <div className="metric-value">{safe}</div>
              </div>
            </div>
            <div className="metric-card" style={{ background: "#f8d7da" }}>
              <div className="metric-icon" style={{ background: "#dc3545", color: "white" }}>🚨</div>
              <div className="metric-body">
                <div className="metric-label">Frauds Blocked</div>
                <div className="metric-value">{frauds}</div>
              </div>
            </div>
            <div className="metric-card" style={{ background: "#fff3cd" }}>
              <div className="metric-icon" style={{ background: "#ffc107", color: "white" }}>💸</div>
              <div className="metric-body">
                <div className="metric-label">Money Saved</div>
                <div className="metric-value">${moneySaved.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Transactions Table - Added margin-bottom for spacing */}
      {total > 0 && (
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 16 }}>🕒 Recent Transactions</h2>
          <div style={{ overflowX: "auto" }}>
            <table className="tx-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Amount</th>
                  <th>Merchant</th>
                  <th>Time</th>
                  <th>Location</th>
                  <th>Result</th>
                  <th>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 10).map((t) => (
                  <tr key={t.id} className={t.prediction === 'fraud' ? 'row-blocked' : ''}>
                    <td>{t.id}</td>
                    <td>${t.amount}</td>
                    <td>{t.merchant_type}</td>
                    <td>{t.time_of_day}</td>
                    <td>{t.location}</td>
                    <td>
                      <span className={`badge ${t.prediction === 'fraud' ? 'badge-blocked' : 'badge-safe'}`}>
                        {t.prediction === 'fraud' ? '✕ Blocked' : '✓ Safe'}
                      </span>
                    </td>
                    <td>{t.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {transactions.length > 10 && (
              <p style={{ textAlign: "center", marginTop: 16, color: "#888", fontSize: 13 }}>
                Showing last 10 transactions. Download PDF for complete history.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Empty State */}
      {total === 0 && !loading && (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📭</div>
          <h3>No Transactions Yet</h3>
          <p style={{ color: "#888", marginTop: 8 }}>
            Go to Safety Check page to test some transactions. Your report will appear here.
          </p>
        </div>
      )}

      {loading && (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <div className="spinner"></div>
          <p style={{ marginTop: 16 }}>Loading your transactions...</p>
        </div>
      )}
    </div>
  );
}