import { useState } from "react";

const FLASK_API = "http://localhost:5000";

export default function SafetyCheck() {
  const [form, setForm] = useState({
    amount: "",
    merchant_type: "online",
    time_of_day: "daytime",
    location: "local",
    frequency: "normal",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setResult(null);
    setError(null);
  };

  const handleCheck = async () => {
    if (!form.amount || isNaN(Number(form.amount))) {
      setError("Please enter a valid payment amount.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch(`${FLASK_API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(form.amount),
          merchant_type: form.merchant_type,
          time_of_day: form.time_of_day,
          location: form.location,
          frequency: form.frequency,
        }),
      });

      if (!res.ok) throw new Error("Server error");

      const data = await res.json();
      setResult(data);

    } catch (err) {
      console.error("API Error:", err);
      setError("Cannot connect to AI server. Please make sure backend is running (python app.py)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Safety Check 🛡</h1>
          <p className="page-sub">Enter payment details below and our AI will instantly tell you if it looks safe or suspicious</p>
        </div>
      </div>

      <div className="safety-layout">
        {/* Form */}
        <div className="card safety-form-card">
          <h2 className="card-title" style={{ marginBottom: 20 }}>Enter Payment Details</h2>

          <div className="form-group">
            <label className="form-label">💰 How much is the payment?</label>
            <div className="input-wrap">
              <span className="input-prefix">$</span>
              <input
                className="form-input with-prefix"
                type="number"
                name="amount"
                placeholder="e.g. 500"
                value={form.amount}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">🏪 Where is the payment going?</label>
            <select className="form-input" name="merchant_type" value={form.merchant_type} onChange={handleChange}>
              <option value="online">Online store / website</option>
              <option value="atm">ATM withdrawal</option>
              <option value="pos">Physical shop / POS machine</option>
              <option value="utility">Utility bill (electricity, gas, internet)</option>
              <option value="unknown">Unknown / I don't recognize it</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">🕐 What time is the payment being made?</label>
            <select className="form-input" name="time_of_day" value={form.time_of_day} onChange={handleChange}>
              <option value="daytime">Daytime (8 AM – 6 PM)</option>
              <option value="evening">Evening (6 PM – 11 PM)</option>
              <option value="late_night">Late Night (11 PM – 5 AM)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">📍 Where is this payment from?</label>
            <select className="form-input" name="location" value={form.location} onChange={handleChange}>
              <option value="local">My city / local area</option>
              <option value="national">Another city in my country</option>
              <option value="international">Another country</option>
              <option value="unknown">Unknown location</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">🔁 How often do you make this type of payment?</label>
            <select className="form-input" name="frequency" value={form.frequency} onChange={handleChange}>
              <option value="normal">Regularly (I do this often)</option>
              <option value="rare">Rarely (once in a while)</option>
              <option value="first_time">First time ever</option>
            </select>
          </div>

          {error && <div className="error-msg">⚠ {error}</div>}

          <button
            className="check-btn"
            onClick={handleCheck}
            disabled={loading}
          >
            {loading ? "🤖 AI Analyzing..." : "🔍 Check if this payment is safe"}
          </button>
        </div>

        {/* Result + Info */}
        <div className="col-stack">
          {/* Result */}
          {result && (
            <div className={`result-card ${result.prediction === "fraud" ? "result-danger" : "result-safe"}`}>
              <div className="result-icon">
                {result.prediction === "fraud" ? "🚨" : "✅"}
              </div>
              <div className="result-title">
                {result.prediction === "fraud"
                  ? "This payment looks suspicious!"
                  : "This payment looks safe!"}
              </div>
              <div className="result-conf">
                AI Confidence: <strong data-tooltip="Higher percentage means the AI is more certain about this prediction">{result.confidence}%</strong>
              </div>
              <div className="result-reason">{result.reason}</div>
              <div className="result-meta">
                Checked by: {result.classifier_used}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="card placeholder-card">
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 8, color: "var(--text-dark)" }}>
                Your result will appear here
              </div>
              <div style={{ color: "var(--text-gray)", fontSize: 14 }}>
                Fill in the payment details on the left and click the check button
              </div>
            </div>
          )}

          {loading && (
            <div className="card placeholder-card">
              <div className="spinner"></div>
              <div style={{ marginTop: 16, color: "var(--text-gray)" }}>AI is analyzing transaction...</div>
            </div>
          )}

          {/* Tips */}
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 14 }}>💡 Signs of a Suspicious Payment</h3>
            {[
              { icon: "💸", text: "Very large amount you didn't expect" },
              { icon: "🌍", text: "Payment from a country you've never visited" },
              { icon: "🕛", text: "Transaction happening in the middle of the night" },
              { icon: "❓", text: "Merchant name you don't recognize at all" },
              { icon: "🔁", text: "Same payment attempted multiple times rapidly" },
            ].map((tip) => (
              <div key={tip.text} className="tip-row">
                <span className="tip-icon">{tip.icon}</span>
                <span className="tip-text">{tip.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}