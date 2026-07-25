import { useState, useEffect } from "react";

function StatusBadge({ status }) {
  const map = {
    safe: { label: "✓ Safe", cls: "badge-safe" },
    fraud: { label: "✕ Blocked", cls: "badge-blocked" },
  };
  const { label, cls } = map[status] || map.safe;
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function Transactions() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/predictions-history')
      .then(res => res.json())
      .then(data => {
        // Format transactions
        const formattedTransactions = data.transactions.map((t) => {
          // Determine merchant name based on amount and result
          let merchant = "Verified Merchant";
          let category = "Standard";
          let location = t.location || "Verified";
          
          if (t.prediction === "fraud") {
            if (t.amount > 5000) {
              merchant = "🚨 Large Suspicious Transaction";
              category = "High Risk";
            } else if (t.amount > 2000) {
              merchant = "🚨 Suspicious Merchant";
              category = "High Risk";
            } else {
              merchant = "🚨 Suspicious Merchant";
              category = "Suspicious";
            }
            location = "Unknown";
          } else {
            if (t.amount > 2000) {
              merchant = "Large Verified Transaction";
              category = "High Value";
            } else {
              merchant = "Verified Merchant";
              category = "Standard";
            }
            location = t.location || "Verified";
          }
          
          return {
            id: t.id,
            displayId: `TXN-${String(t.id).padStart(4, '0')}`,
            merchant: merchant,
            category: category,
            amount: t.amount,
            time: t.transaction_time || t.time_of_day,
            status: t.prediction,  // 'safe' or 'fraud'
            location: location,
            confidence: t.confidence
          };
        });
        
        setTransactions(formattedTransactions);
        setLoading(false);
      })
      .catch(err => {
        console.log("Backend not running");
        setLoading(false);
      });
  }, []);

  const filtered = transactions.filter((t) => {
    const matchFilter = filter === "all" || 
                        (filter === "safe" && t.status === "safe") ||
                        (filter === "fraud" && t.status === "fraud");
    
    const matchSearch = 
      t.displayId.toLowerCase().includes(search.toLowerCase()) ||
      t.merchant.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.location.toLowerCase().includes(search.toLowerCase()) ||
      t.amount.toString().includes(search.toLowerCase()) ||
      t.status.toLowerCase().includes(search.toLowerCase());
    
    return matchFilter && matchSearch;
  });

  const counts = {
    all: transactions.length,
    safe: transactions.filter((t) => t.status === "safe").length,
    fraud: transactions.filter((t) => t.status === "fraud").length,
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">My Payments</h1>
          <p className="page-sub">Loading your transaction history...</p>
        </div>
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Payments</h1>
          <p className="page-sub">A full history of all your payments and their safety status</p>
        </div>
      </div>

      <div className="filter-pills">
        {[
          { key: "all", label: `All Payments (${counts.all})` },
          { key: "safe", label: `✓ Safe (${counts.safe})` },
          { key: "fraud", label: `✕ Blocked (${counts.fraud})` },
        ].map((f) => (
          <button
            key={f.key}
            className={`pill-btn ${filter === f.key ? "pill-active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
        
        <input
          className="search-input"
          placeholder="🔍 Search payments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        
        {/* EXPORT CSV BUTTON - NEW */}
        <button 
          className="pill-btn" 
          style={{ 
            background: "#27ae60", 
            color: "white", 
            border: "none",
            display: "flex",
            alignItems: "center",
            gap: "6px"
          }}
          onClick={() => window.open('http://localhost:5000/export-csv', '_blank')}
        >
          📥 Export CSV
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="tx-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Merchant</th>
              <th>Category</th>
              <th>Location</th>
              <th>Time</th>
              <th>Amount</th>
              <th>ML Result</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "40px" }}>
                  No payments found.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => (
                <tr key={tx.id} className={tx.status === "fraud" ? "row-blocked" : ""}>
                  <td className="tx-id-cell">{tx.displayId}</td>
                  <td>
                    {tx.merchant}
                    <div style={{ fontSize: 10, color: "#888", marginTop: 4 }}>
                      ML Confidence: {tx.confidence}%
                    </div>
                  </td>
                  <td><span className="cat-tag">{tx.category}</span></td>
                  <td>{tx.location}</td>
                  <td>{tx.time}</td>
                  <td>${tx.amount.toLocaleString()}</td>
                  <td><StatusBadge status={tx.status} /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}