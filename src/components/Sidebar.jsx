import { useState, useEffect } from 'react';
import { useTheme } from '../ThemeContext';

export default function Sidebar({ activePage, setActivePage }) {
    const { isDark, toggleTheme } = useTheme();
    const [unreadCount, setUnreadCount] = useState(0);
    
    const navItems = [
      { id: "dashboard", label: "Home", icon: "⊞" },
      { id: "transactions", label: "My Payments", icon: "↕" },
      { id: "safety", label: "Safety Check", icon: "🛡" },
      { id: "reports", label: "Reports", icon: "📊" },
      { id: "alerts", label: "Alerts", icon: "🔔" },
      { id: "settings", label: "Settings", icon: "⚙" },
    ];
  
    // Fetch real unread alerts count
    useEffect(() => {
      const fetchUnreadCount = async () => {
        try {
          const response = await fetch('http://localhost:5000/alerts');
          const data = await response.json();
          setUnreadCount(data.unread_count || 0);
        } catch (error) {
          console.log("Backend not running");
        }
      };
      
      fetchUnreadCount();
      
      // Refresh every 10 seconds
      const interval = setInterval(fetchUnreadCount, 10000);
      return () => clearInterval(interval);
    }, []);
  
    return (
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🛡</div>
          <div>
            <div className="logo-title">FraudGuard</div>
            <div className="logo-sub">Powered by AI</div>
          </div>
        </div>
  
        <div className="sidebar-user">
          <div className="user-avatar">SA</div>
          <div>
            <div className="user-name">Sadia Afzaal</div>
            <div className="user-status">
              <span className="status-dot"></span> Protected
            </div>
          </div>
        </div>
  
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.id === "alerts" && unreadCount > 0 && (
                <span className="nav-badge">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>
  
        <div className="sidebar-footer">
          {/* Theme Toggle Button */}
          <button className="nav-item" onClick={toggleTheme} style={{ marginBottom: 12 }}>
            <span className="nav-icon">{isDark ? "☀️" : "🌙"}</span>
            <span className="nav-label">{isDark ? "Light Mode" : "Dark Mode"}</span>
          </button>
  
          <div className="alert-box">
            <div className="alert-box-title">⚠ Heads Up!</div>
            <div className="alert-box-text">
              {unreadCount > 0 
                ? `${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}`
                : "No new alerts"}
            </div>
          </div>
        </div>
      </aside>
    );
}