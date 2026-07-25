export const recentTransactions = [
    { id: "TXN-9921", merchant: "Carrefour Superstore", category: "Grocery", amount: 34.50, time: "2 min ago", status: "safe", icon: "🛒", location: "Karachi" },
    { id: "TXN-9920", merchant: "Unknown Merchant #482", category: "Online", amount: 2841.00, time: "9 min ago", status: "blocked", icon: "⚠️", location: "Unknown" },
    { id: "TXN-9919", merchant: "HBL ATM — DHA", category: "ATM", amount: 5000.00, time: "22 min ago", status: "safe", icon: "🏧", location: "Karachi" },
    { id: "TXN-9918", merchant: "Daraz.pk", category: "Online", amount: 1299.00, time: "1 hr ago", status: "safe", icon: "📦", location: "Karachi" },
    { id: "TXN-9917", merchant: "Foreign Transaction", category: "International", amount: 999.99, time: "2 hr ago", status: "review", icon: "🌍", location: "Dubai" },
    { id: "TXN-9916", merchant: "Pizza Hut Clifton", category: "Food", amount: 850.00, time: "3 hr ago", status: "safe", icon: "🍕", location: "Karachi" },
    { id: "TXN-9915", merchant: "Suspicious POS #11", category: "POS", amount: 3500.00, time: "4 hr ago", status: "blocked", icon: "🚫", location: "Unknown" },
    { id: "TXN-9914", merchant: "PTCL Bill Payment", category: "Utility", amount: 1200.00, time: "5 hr ago", status: "safe", icon: "💡", location: "Karachi" },
  ];
  
  export const weeklyData = [
    { day: "Mon", safe: 210, blocked: 2 },
    { day: "Tue", safe: 185, blocked: 1 },
    { day: "Wed", safe: 240, blocked: 4 },
    { day: "Thu", safe: 198, blocked: 1 },
    { day: "Fri", safe: 270, blocked: 3 },
    { day: "Sat", safe: 155, blocked: 2 },
    { day: "Sun", safe: 130, blocked: 1 },
  ];
  
  export const riskFactors = [
    { label: "Unusual Amount", level: 88, color: "#e74c3c" },
    { label: "Unknown Location", level: 72, color: "#e67e22" },
    { label: "Late Night Time", level: 60, color: "#e67e22" },
    { label: "New Merchant", level: 45, color: "#27ae60" },
    { label: "Repeated Attempt", level: 30, color: "#27ae60" },
  ];
  
  export const allTransactions = [
    { id: "TXN-9921", merchant: "Carrefour Superstore", category: "Grocery", amount: 34.50, date: "May 08, 2026", time: "11:42 AM", status: "safe", location: "Karachi" },
    { id: "TXN-9920", merchant: "Unknown Merchant #482", category: "Online", amount: 2841.00, date: "May 08, 2026", time: "11:33 AM", status: "blocked", location: "Unknown" },
    { id: "TXN-9919", merchant: "HBL ATM — DHA", category: "ATM", amount: 5000.00, date: "May 08, 2026", time: "11:20 AM", status: "safe", location: "Karachi" },
    { id: "TXN-9918", merchant: "Daraz.pk", category: "Online", amount: 1299.00, date: "May 08, 2026", time: "10:45 AM", status: "safe", location: "Karachi" },
    { id: "TXN-9917", merchant: "Foreign Transaction", category: "International", amount: 999.99, date: "May 08, 2026", time: "09:30 AM", status: "review", location: "Dubai" },
    { id: "TXN-9916", merchant: "Pizza Hut Clifton", category: "Food", amount: 850.00, date: "May 08, 2026", time: "08:15 AM", status: "safe", location: "Karachi" },
    { id: "TXN-9915", merchant: "Suspicious POS #11", category: "POS", amount: 3500.00, date: "May 07, 2026", time: "11:55 PM", status: "blocked", location: "Unknown" },
    { id: "TXN-9914", merchant: "PTCL Bill Payment", category: "Utility", amount: 1200.00, date: "May 07, 2026", time: "07:00 PM", status: "safe", location: "Karachi" },
    { id: "TXN-9913", merchant: "MCB ATM — Gulshan", category: "ATM", amount: 10000.00, date: "May 07, 2026", time: "04:30 PM", status: "safe", location: "Karachi" },
    { id: "TXN-9912", merchant: "Netflix Subscription", category: "Online", amount: 1100.00, date: "May 07, 2026", time: "12:00 PM", status: "safe", location: "Online" },
    { id: "TXN-9911", merchant: "Unknown ATM #99", category: "ATM", amount: 25000.00, date: "May 06, 2026", time: "02:17 AM", status: "blocked", location: "Unknown" },
    { id: "TXN-9910", merchant: "Imtiaz Super Market", category: "Grocery", amount: 2300.00, date: "May 06, 2026", time: "06:45 PM", status: "safe", location: "Karachi" },
  ];
  
  export const alerts = [
    { id: 1, type: "blocked", title: "Payment Blocked!", message: "A payment of $2,841 from an unknown merchant was automatically blocked.", time: "9 min ago", read: false },
    { id: 2, type: "review", title: "Unusual Payment Detected", message: "A transaction of $999.99 from Dubai was flagged for review.", time: "2 hr ago", read: false },
    { id: 3, type: "blocked", title: "Suspicious ATM Activity", message: "A $25,000 ATM withdrawal at 2 AM from an unknown location was blocked.", time: "Yesterday", read: false },
    { id: 4, type: "info", title: "Weekly Report Ready", message: "Your weekly fraud protection summary is now available in Reports.", time: "2 days ago", read: true },
    { id: 5, type: "success", title: "System Updated", message: "Our fraud detection AI was updated. Your protection is now stronger.", time: "3 days ago", read: true },
  ];