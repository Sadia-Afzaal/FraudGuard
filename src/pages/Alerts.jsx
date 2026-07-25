import { useState, useEffect } from "react";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    blocked_alerts: true,
    review_alerts: true,
    weekly_summary: true,
    system_updates: false
  });

  // Fetch alerts from backend
  const fetchAlerts = async () => {
    try {
      const response = await fetch('http://localhost:5000/alerts');
      const data = await response.json();
      setAlerts(data.alerts || []);
    } catch (error) {
      console.log("Backend not running");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // Refresh alerts every 10 seconds
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const markRead = async (id) => {
    try {
      await fetch('http://localhost:5000/alerts/mark-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alert_id: id })
      });
      fetchAlerts(); // Refresh the list
    } catch (error) {
      console.log("Error marking alert as read");
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('http://localhost:5000/alerts/mark-all-read', {
        method: 'POST'
      });
      fetchAlerts(); // Refresh the list
    } catch (error) {
      console.log("Error marking all as read");
    }
  };

  const toggleSetting = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  const iconMap = {
    blocked: { icon: "🚫", bg: "#fdecea", color: "#d32f2f" },
    review: { icon: "⚠️", bg: "#fff8e1", color: "#f57c00" },
    info: { icon: "ℹ️", bg: "#e8f4fd", color: "#1a73e8" },
    success: { icon: "✅", bg: "#e8f5e9", color: "#2e7d32" },
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">Alerts & Notifications 🔔</h1>
          <p className="page-sub">Loading your alerts...</p>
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
          <h1 className="page-title">Alerts & Notifications 🔔</h1>
          <p className="page-sub">Real-time fraud alerts and account updates</p>
        </div>
        {unreadCount > 0 && (
          <button className="mark-all-btn" onClick={markAllRead}>
            Mark all as read ({unreadCount})
          </button>
        )}
      </div>

      {unreadCount > 0 && (
        <div className="unread-banner">
          🔔 You have <strong>{unreadCount} unread alert{unreadCount > 1 ? "s" : ""}</strong>
        </div>
      )}

      {alerts.length === 0 && (
        <div className="all-read-banner">
          ✅ All caught up! No alerts at this time.
        </div>
      )}

      <div className="alerts-list">
        {alerts.map((alert) => {
          const { icon, bg, color } = iconMap[alert.type] || iconMap.info;
          return (
            <div
              key={alert.id}
              className={`alert-item ${!alert.read ? "alert-unread" : ""}`}
            >
              <div className="alert-icon" style={{ background: bg, color }}>
                {icon}
              </div>
              <div className="alert-content">
                <div className="alert-title" style={{ color }}>
                  {alert.title}
                  {!alert.read && <span className="new-tag">New</span>}
                </div>
                <div className="alert-message">{alert.message}</div>
                <div className="alert-time">
                  {alert.date} at {alert.time}
                </div>
              </div>
              {!alert.read && (
                <button className="dismiss-btn" onClick={() => markRead(alert.id)}>
                  Dismiss
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h2 className="card-title" style={{ marginBottom: 14 }}>Alert Preferences</h2>
        <div className="alert-settings">
          <div className="setting-row">
            <span>🚨 Notify when payment is blocked</span>
            <div 
              className={`toggle ${settings.blocked_alerts ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("blocked_alerts")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          <div className="setting-row">
            <span>⚠️ Notify for suspicious payments</span>
            <div 
              className={`toggle ${settings.review_alerts ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("review_alerts")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          <div className="setting-row">
            <span>📊 Send weekly protection summary</span>
            <div 
              className={`toggle ${settings.weekly_summary ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("weekly_summary")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
          <div className="setting-row">
            <span>🔄 Notify when system is updated</span>
            <div 
              className={`toggle ${settings.system_updates ? "toggle-on" : "toggle-off"}`}
              onClick={() => toggleSetting("system_updates")}
            >
              <div className="toggle-thumb"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}