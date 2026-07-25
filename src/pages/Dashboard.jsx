import { useState, useEffect } from "react";
import { riskFactors } from "../data/mockData";

// CountUp component for smooth number animation
function CountUp({ end, duration = 1000 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    let animationFrame = null;
    
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };
    
    animationFrame = requestAnimationFrame(animate);
    
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
    };
  }, [end, duration]);
  
  return <span>{count.toLocaleString()}</span>;
}

function WeeklyChart({ data }) {
  // Find the MAXIMUM value across ALL days and BOTH types
  const allValues = [...data.map(d => d.safe), ...data.map(d => d.blocked)];
  const globalMax = Math.max(...allValues, 1);
  
  return (
    <div className="weekly-chart">
      {data.map((d) => (
        <div key={d.day} className="chart-col">
          <div className="chart-bar-wrap">
            <div 
              className="chart-bar-safe" 
              style={{ 
                height: `${(d.safe / globalMax) * 80}px`, 
                background: "#6c5ce7" 
              }}
            >
              <span className="bar-value">{d.safe}</span>
            </div>
            <div 
              className="chart-bar-blocked" 
              style={{ 
                height: `${(d.blocked / globalMax) * 80}px`, 
                background: "#e74c3c" 
              }}
            >
              <span className="bar-value">{d.blocked}</span>
            </div>
          </div>
          <div className="chart-day">{d.day}</div>
          <div style={{ fontSize: 10, color: "var(--text-gray)", marginTop: 4 }}>
            {d.safe + d.blocked} total
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  // State for real ML statistics
  const [mlStats, setMlStats] = useState({
    total_checked: 0,
    frauds_detected: 0,
    money_saved: 0,
    best_model: "Loading...",
    accuracy: 0
  });

  // State for model performance
  const [modelPerformance, setModelPerformance] = useState(null);
  const [bestModel, setBestModel] = useState(null);
  const [weeklyData, setWeeklyData] = useState([
    { day: "Mon", safe: 0, blocked: 0 },
    { day: "Tue", safe: 0, blocked: 0 },
    { day: "Wed", safe: 0, blocked: 0 },
    { day: "Thu", safe: 0, blocked: 0 },
    { day: "Fri", safe: 0, blocked: 0 },
    { day: "Sat", safe: 0, blocked: 0 },
    { day: "Sun", safe: 0, blocked: 0 },
  ]);

  // Fetch real ML stats from backend
  useEffect(() => {
    fetch('http://localhost:5000/dashboard-stats')
      .then(res => res.json())
      .then(data => {
        setMlStats({
          total_checked: data.total_checked,
          frauds_detected: data.frauds_detected,
          money_saved: data.money_saved,
          best_model: data.best_model,
          accuracy: data.accuracy
        });
      })
      .catch(err => {
        console.log("Backend not running");
      });
    
    // Fetch model performance
    fetch('http://localhost:5000/models')
      .then(res => res.json())
      .then(data => {
        setModelPerformance(data.performance);
        setBestModel(data.best_model);
      })
      .catch(err => console.log("Error fetching models"));
    
    // Fetch weekly statistics
    fetch('http://localhost:5000/weekly-stats')
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          setWeeklyData(data);
        }
      })
      .catch(err => console.log("Error fetching weekly stats"));
  }, []);

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, Sadia 👋</h1>
          <p className="page-sub">Your account is protected 24/7 — here's your summary</p>
        </div>
        <div className="safe-pill">
          <span className="safe-dot"></span>
          Account Safe
        </div>
      </div>

      {/* Metric Cards - With Count Up Animation */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon" style={{ background: "#e8f4fd", color: "#1a73e8" }}>🤖</div>
          <div className="metric-body">
            <div className="metric-label">Transactions Analyzed</div>
            <div className="metric-value">
              <CountUp end={mlStats.total_checked} duration={1000} />
            </div>
            <div className="metric-note success-note">Using {mlStats.best_model}</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ background: "#fdecea", color: "#d32f2f" }}>🚨</div>
          <div className="metric-body">
            <div className="metric-label">Frauds Detected</div>
            <div className="metric-value danger-val">
              <CountUp end={mlStats.frauds_detected} duration={1000} />
            </div>
            <div className="metric-note danger-note">Stopped automatically</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon" style={{ background: "#e8f5e9", color: "#2e7d32" }}>💰</div>
          <div className="metric-body">
            <div className="metric-label">Money Saved</div>
            <div className="metric-value">
              $<CountUp end={mlStats.money_saved} duration={1000} />
            </div>
            <div className="metric-note success-note">Potential fraud stopped</div>
          </div>
        </div>
        <div className="metric-card highlight-card">
          <div className="metric-icon" style={{ background: "rgba(255,255,255,0.2)", color: "#fff" }}>🏆</div>
          <div className="metric-body">
            <div className="metric-label" style={{ color: "rgba(255,255,255,0.8)" }}>Best Model</div>
            <div className="metric-value" style={{ color: "#fff" }}>
              {mlStats.best_model}
            </div>
            <div className="metric-note" style={{ color: "rgba(255,255,255,0.75)" }}>
              Accuracy: <CountUp end={mlStats.accuracy} duration={1000} />%
            </div>
          </div>
        </div>
      </div>

      {/* ML Model Performance - Beautiful Table */}
      <div className="card" style={{ marginBottom: "40px" }}>
        <div className="card-header">
          <h2 className="card-title">🤖 ML Model Performance</h2>
          <span className="card-tag">5 Classifiers</span>
        </div>
        <p className="card-desc">Our system uses 5 machine learning classifiers. The best model is automatically selected for predictions.</p>
        
        <div style={{ overflowX: "auto" }}>
          <table className="tx-table">
            <thead>
              <tr>
                <th>Classifier</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1 Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {modelPerformance && Object.entries(modelPerformance).map(([name, metrics]) => (
                <tr key={name} className={bestModel === name ? "best-row" : ""}>
                  <td style={{ fontWeight: 600 }}>
                    {name}
                    {bestModel === name && <span className="best-badge">🏆 BEST</span>}
                   </td>
                  <td style={{ color: "#27ae60", fontWeight: 600 }}>{metrics.accuracy}%</td>
                  <td>{metrics.precision}%</td>
                  <td>{metrics.recall}%</td>
                  <td>{metrics.f1}%</td>
                  <td>
                    {bestModel === name ? (
                      <span className="badge badge-safe">✓ Active</span>
                    ) : (
                      <span className="badge badge-review">Standby</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="two-col">
        {/* Weekly chart */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">📊 Payments This Week</h2>
          </div>
          <div className="chart-legend">
            <span className="legend-dot safe-dot-legend"></span> Safe Transactions
            <span className="legend-dot fraud-dot-legend" style={{ marginLeft: 16 }}></span> Blocked Frauds
          </div>
          <WeeklyChart data={weeklyData} />
        </div>

        {/* Risk factors */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">⚠️ Risk Factors</h2>
          </div>
          <p className="card-desc">What our AI checks on every payment</p>
          {riskFactors.map((f) => (
            <div key={f.label} className="risk-row">
              <div className="risk-label">{f.label}</div>
              <div className="risk-track">
                <div
                  className="risk-fill"
                  style={{ width: `${f.level}%`, background: f.color }}
                ></div>
              </div>
              <div className="risk-pct" style={{ color: f.color }}>
                {f.level >= 70 ? "High" : f.level >= 50 ? "Medium" : "Low"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="card how-card">
        <h2 className="card-title" style={{ marginBottom: 16 }}>🛡️ How We Protect You</h2>
        <div className="steps-row">
          <div className="step-item">
            <div className="step-num">1</div>
            <div className="step-title">Instant Scan</div>
            <div className="step-desc">Every payment checked in milliseconds</div>
          </div>
          <div className="step-item">
            <div className="step-num">2</div>
            <div className="step-title">Flag Suspicious</div>
            <div className="step-desc">Unusual patterns raise red flags</div>
          </div>
          <div className="step-item">
            <div className="step-num">3</div>
            <div className="step-title">Auto-Block</div>
            <div className="step-desc">Fraud stopped before money leaves</div>
          </div>
          <div className="step-item">
            <div className="step-num">4</div>
            <div className="step-title">Stay Informed</div>
            <div className="step-desc">You get instant alerts</div>
          </div>
        </div>
      </div>
    </div>
  );
}