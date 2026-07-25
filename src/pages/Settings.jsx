import { useState, useEffect } from "react";

export default function Settings() {
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: true,
    weeklyReport: true
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  
  const [twoFA, setTwoFA] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loginHistory, setLoginHistory] = useState([]);
  const [showLoginHistory, setShowLoginHistory] = useState(false);

  // Load settings from localStorage on startup
  useEffect(() => {
    const savedNotifications = localStorage.getItem("notificationSettings");
    const savedTwoFA = localStorage.getItem("twoFAEnabled");
    
    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
    if (savedTwoFA) {
      setTwoFA(savedTwoFA === "true");
    }
    
    // Load login history
    const history = localStorage.getItem("loginHistory");
    if (history) {
      setLoginHistory(JSON.parse(history));
    } else {
      const demoHistory = [
        { time: "Today, 09:30 AM", device: "Chrome on Windows", location: "Karachi, Pakistan", ip: "192.168.1.1" },
        { time: "Yesterday, 08:15 PM", device: "Safari on iPhone", location: "Karachi, Pakistan", ip: "192.168.1.2" },
        { time: "May 14, 2026, 10:00 AM", device: "Firefox on Mac", location: "Karachi, Pakistan", ip: "192.168.1.3" },
      ];
      setLoginHistory(demoHistory);
      localStorage.setItem("loginHistory", JSON.stringify(demoHistory));
    }
  }, []);

  const toggleSetting = (key) => {
    const newSettings = { ...notifications, [key]: !notifications[key] };
    setNotifications(newSettings);
    localStorage.setItem("notificationSettings", JSON.stringify(newSettings));
    setMessage({ text: "Notification settings saved!", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const toggleTwoFA = () => {
    const newValue = !twoFA;
    setTwoFA(newValue);
    localStorage.setItem("twoFAEnabled", newValue);
    setMessage({ text: newValue ? "Two-Factor Authentication enabled!" : "Two-Factor Authentication disabled!", type: "success" });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const submitPasswordChange = () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ text: "New passwords do not match!", type: "error" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      setMessage({ text: "Password must be at least 6 characters!", type: "error" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      return;
    }
    
    setMessage({ text: "Password changed successfully!", type: "success" });
    setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setShowPasswordForm(false);
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings ⚙️</h1>
          <p className="page-sub">Manage your account preferences and security settings</p>
        </div>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className={`alert-box ${message.type === "success" ? "alert-success" : "alert-error"}`} style={{ 
          marginBottom: 20, 
          background: message.type === "success" ? "#d4edda" : "#f8d7da",
          color: message.type === "success" ? "#155724" : "#721c24",
          borderLeft: `3px solid ${message.type === "success" ? "#28a745" : "#dc3545"}`
        }}>
          {message.text}
        </div>
      )}

      {/* Notification Preferences */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 className="card-title" style={{ marginBottom: 20 }}>🔔 Notification Preferences</h2>
        <div className="alert-settings">
          <div className="setting-row">
            <span>📧 Email alerts for blocked transactions</span>
            <div 
              className={`toggle ${notifications.emailAlerts ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("emailAlerts")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          <div className="setting-row">
            <span>📱 SMS for suspicious activity over $1000</span>
            <div 
              className={`toggle ${notifications.smsAlerts ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("smsAlerts")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          <div className="setting-row">
            <span>📊 Send weekly protection summary</span>
            <div 
              className={`toggle ${notifications.weeklyReport ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("weeklyReport")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 className="card-title" style={{ marginBottom: 20 }}>🔒 Security Settings</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          
          {/* Two-Factor Authentication */}
          <div className="setting-row" style={{ padding: "12px", background: "var(--border)", borderRadius: 8 }}>
            <div>
              <span>📱 Two-Factor Authentication</span>
              <div style={{ fontSize: 12, color: "var(--text-gray)", marginTop: 4 }}>
                {twoFA ? "Enabled - Extra security layer active" : "Disabled - Recommended for better security"}
              </div>
            </div>
            <div 
              className={`toggle ${twoFA ? "toggle-on" : "toggle-off"}`}
              onClick={toggleTwoFA}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          
          {/* Change Password Button */}
          <button 
            className="check-btn" 
            style={{ background: "#6c5ce7", width: "auto" }}
            onClick={() => setShowPasswordForm(!showPasswordForm)}
          >
            🔑 {showPasswordForm ? "Cancel" : "Change Password"}
          </button>
          
          {showPasswordForm && (
            <div style={{ marginTop: 8, padding: 16, background: "var(--border)", borderRadius: 8 }}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input 
                  type="password" 
                  name="currentPassword"
                  className="form-input" 
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input 
                  type="password" 
                  name="newPassword"
                  className="form-input" 
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  className="form-input" 
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                />
              </div>
              <button 
                className="check-btn" 
                style={{ background: "#27ae60", marginTop: 8 }}
                onClick={submitPasswordChange}
              >
                Save New Password
              </button>
            </div>
          )}
          
          {/* View Login History Button */}
          <button 
            className="check-btn" 
            style={{ background: "#f39c12", width: "auto" }}
            onClick={() => setShowLoginHistory(!showLoginHistory)}
          >
            👁️ {showLoginHistory ? "Hide" : "View"} Login History
          </button>
          
          {showLoginHistory && (
            <div style={{ marginTop: 8, overflowX: "auto" }}>
              <table className="tx-table">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Device</th>
                    <th>Location</th>
                    <th>IP Address</th>
                  </tr>
                </thead>
                <tbody>
                  {loginHistory.map((login, index) => (
                    <tr key={index}>
                      <td>{login.time}</td>
                      <td>{login.device}</td>
                      <td>{login.location}</td>
                      <td>{login.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Linked Cards */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 className="card-title" style={{ marginBottom: 20 }}>💳 Linked Cards & Accounts</h2>
        <div className="tx-list">
          <div className="tx-row">
            <div className="tx-icon" style={{ background: "#e8f4fd" }}>💳</div>
            <div className="tx-info">
              <div className="tx-merchant">HBL Debit Card</div>
              <div className="tx-meta">•••• 4821 • Expires 12/28</div>
            </div>
            <button className="dismiss-btn" onClick={() => alert("Card removal request sent to bank")}>Remove</button>
          </div>
          <div className="tx-row">
            <div className="tx-icon" style={{ background: "#e8f4fd" }}>💳</div>
            <div className="tx-info">
              <div className="tx-merchant">MCB Credit Card</div>
              <div className="tx-meta">•••• 7356 • Expires 06/27</div>
            </div>
            <button className="dismiss-btn" onClick={() => alert("Card removal request sent to bank")}>Remove</button>
          </div>
          <button className="check-btn" style={{ marginTop: 12, background: "#27ae60" }} onClick={() => alert("Add new card feature coming soon")}>
            + Add New Card
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ border: "1px solid #dc3545" }}>
        <h2 className="card-title" style={{ marginBottom: 16, color: "#dc3545" }}>⚠️ Danger Zone</h2>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="check-btn" style={{ background: "#dc3545", width: "auto" }} onClick={() => alert("Deactivate account feature coming soon")}>
            🗑️ Deactivate Account
          </button>
          <button className="check-btn" style={{ background: "#dc3545", width: "auto" }} onClick={() => alert("Export data feature coming soon")}>
            📤 Export All Data
          </button>
        </div>
      </div>
    </div>
  );
}