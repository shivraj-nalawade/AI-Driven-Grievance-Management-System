import React, { useState } from 'react';

// STYLES with Professional Dark Theme
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

:root {
  --primary: #6366f1;
  --primary-dark: #4f46e5;
  --primary-light: #818cf8;
  --secondary: #10b981;
  --secondary-dark: #0d9488;
  --accent: #f59e0b;
  --success: #10b981;
  --warning: #f59e0b;
  --danger: #ef4444;
  --dark-bg: #0f172a;
  --dark-card: #1e293b;
  --dark-border: #334155;
  --dark-text: #cbd5e1;
  --dark-text-light: #94a3b8;
  --white: #ffffff;
  --gradient-primary: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  --gradient-success: linear-gradient(135deg, #10b981 0%, #059669 100%);
  --gradient-dark: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --shadow-primary: 0 10px 30px rgba(99, 102, 241, 0.3);
}

body {
  background: var(--dark-bg);
  color: var(--dark-text);
  line-height: 1.6;
  min-height: 100vh;
  overflow-x: hidden;
}

.container {
  width: 100%;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Header Styles */
.header {
  background: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--dark-border);
  position: sticky;
  top: 0;
  z-index: 1000;
  box-shadow: var(--shadow-lg);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 80px;
  padding: 0 2rem;
  width: 100%;
}

.logo {
  display: flex;
  align-items: center;
  gap: 1.2rem;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.logo:hover {
  transform: translateX(-5px);
}

.logo-icon {
  width: 50px;
  height: 50px;
  background: var(--gradient-primary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-weight: bold;
  font-size: 1.5rem;
  box-shadow: var(--shadow-primary);
  position: relative;
  overflow: hidden;
}

.logo-icon::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transform: rotate(45deg);
  animation: shine 3s infinite;
}

@keyframes shine {
  0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); }
  100% { transform: translateX(100%) translateY(100%) rotate(45deg); }
}

.logo-text h1 {
  font-size: 1.6rem;
  font-weight: 700;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
  letter-spacing: -0.5px;
}

.logo-text p {
  font-size: 0.85rem;
  color: var(--dark-text-light);
  margin: 0;
  font-weight: 500;
}

.nav {
  display: flex;
  align-items: center;
  gap: 2.5rem;
}

.nav-link {
  text-decoration: none;
  color: var(--dark-text-light);
  font-weight: 500;
  padding: 0.8rem 1.5rem;
  border-radius: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
  border: none;
  background: none;
  font-size: 1rem;
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.nav-link:hover {
  color: var(--white);
  background: rgba(99, 102, 241, 0.1);
  transform: translateY(-2px);
}

.nav-link.active {
  color: var(--white);
  background: rgba(99, 102, 241, 0.15);
  font-weight: 600;
}

.nav-link.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: var(--gradient-primary);
  border-radius: 4px 0 0 4px;
}

/* Button Styles */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem 2rem;
  border-radius: 12px;
  border: none;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  position: relative;
  overflow: hidden;
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  transition: left 0.5s ease;
}

.btn:hover::before {
  left: 100%;
}

.btn-primary {
  background: var(--gradient-primary);
  color: var(--white);
  box-shadow: var(--shadow-primary);
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(99, 102, 241, 0.4);
}

.btn-secondary {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary-light);
  border: 1px solid rgba(99, 102, 241, 0.3);
}

.btn-secondary:hover {
  background: rgba(99, 102, 241, 0.2);
  transform: translateY(-2px);
}

.btn-success {
  background: var(--gradient-success);
  color: var(--white);
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
}

.btn-success:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(16, 185, 129, 0.4);
}

.btn-outline {
  background: transparent;
  color: var(--primary-light);
  border: 1px solid rgba(99, 102, 241, 0.5);
}

.btn-outline:hover {
  background: rgba(99, 102, 241, 0.1);
  border-color: var(--primary);
  transform: translateY(-2px);
}

/* Card Styles */
.card {
  background: var(--dark-card);
  border-radius: 20px;
  box-shadow: var(--shadow-xl);
  padding: 2.5rem;
  border: 1px solid var(--dark-border);
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--gradient-primary);
  border-radius: 20px 20px 0 0;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
  border-color: rgba(99, 102, 241, 0.3);
}

.gradient-card {
  background: var(--gradient-primary);
  color: var(--white);
  border-radius: 20px;
  padding: 3.5rem;
  box-shadow: var(--shadow-primary);
  position: relative;
  overflow: hidden;
}

.gradient-card::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: float 20s linear infinite;
  opacity: 0.1;
}

@keyframes float {
  0% { transform: translateY(0) rotate(0deg); }
  100% { transform: translateY(-50px) rotate(360deg); }
}

.success-card {
  background: var(--gradient-success);
  color: var(--white);
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 40px rgba(16, 185, 129, 0.2);
}

/* Status Badges */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.7rem 1.4rem;
  border-radius: 50px;
  font-size: 0.9rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.badge-open {
  background: rgba(245, 158, 11, 0.15);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.badge-progress {
  background: rgba(99, 102, 241, 0.15);
  color: var(--primary-light);
  border: 1px solid rgba(99, 102, 241, 0.3);
}

.badge-resolved {
  background: rgba(16, 185, 129, 0.15);
  color: var(--secondary);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

/* Form Styles */
.form-group {
  margin-bottom: 2rem;
  position: relative;
}

.form-label {
  display: block;
  margin-bottom: 0.8rem;
  font-weight: 500;
  color: var(--dark-text);
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 1.2rem 1.5rem;
  border: 1px solid var(--dark-border);
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: rgba(30, 41, 59, 0.8);
  color: var(--dark-text);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
  background: rgba(30, 41, 59, 1);
}

.form-textarea {
  width: 100%;
  padding: 1.5rem;
  border: 1px solid var(--dark-border);
  border-radius: 12px;
  font-size: 1rem;
  resize: vertical;
  min-height: 160px;
  background: rgba(30, 41, 59, 0.8);
  color: var(--dark-text);
  transition: all 0.3s ease;
}

.form-textarea:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
  background: rgba(30, 41, 59, 1);
}

.form-select {
  width: 100%;
  padding: 1.2rem 1.5rem;
  border: 1px solid var(--dark-border);
  border-radius: 12px;
  font-size: 1rem;
  background: rgba(30, 41, 59, 0.8);
  color: var(--dark-text);
  cursor: pointer;
  transition: all 0.3s ease;
}

.form-select:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
  background: rgba(30, 41, 59, 1);
}

/* Hero Section */
.hero {
  padding: 8rem 2rem 6rem;
  text-align: center;
  position: relative;
  overflow: hidden;
  width: 100%;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 50%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.1) 0%, transparent 50%),
    radial-gradient(circle at 40% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
  z-index: -1;
}

.hero h1 {
  font-size: 4.5rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, var(--white) 0%, var(--primary-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1.1;
  letter-spacing: -1px;
}

.hero-subtitle {
  font-size: 1.5rem;
  color: var(--dark-text-light);
  max-width: 800px;
  margin: 0 auto 3rem;
  line-height: 1.6;
  font-weight: 400;
}

.hero-description {
  font-size: 1.2rem;
  color: var(--dark-text);
  max-width: 900px;
  margin: 0 auto 4rem;
  line-height: 1.7;
  opacity: 0.9;
}

/* Features Grid */
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 3rem;
  margin: 5rem 0;
}

.feature-card {
  background: var(--dark-card);
  border-radius: 20px;
  padding: 2.5rem;
  position: relative;
  overflow: hidden;
  border: 1px solid var(--dark-border);
  transition: all 0.4s ease;
}

.feature-card:hover {
  transform: translateY(-10px);
  border-color: var(--primary);
  box-shadow: var(--shadow-primary);
}

.feature-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--gradient-primary);
  border-radius: 20px 20px 0 0;
}

.feature-icon {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
}

/* Footer */
.footer {
  background: var(--dark-card);
  color: var(--white);
  padding: 6rem 0 3rem;
  margin-top: 8rem;
  border-top: 1px solid var(--dark-border);
  position: relative;
}

.footer::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--gradient-primary);
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 4rem;
  margin-bottom: 4rem;
}

.footer-section h3 {
  font-size: 1.8rem;
  margin-bottom: 2rem;
  color: var(--white);
  font-weight: 700;
}

.footer-section p {
  color: var(--dark-text-light);
  line-height: 1.7;
  margin-bottom: 1.5rem;
}

.footer-section a {
  color: var(--dark-text-light);
  text-decoration: none;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin-bottom: 1rem;
  font-weight: 500;
}

.footer-section a:hover {
  color: var(--primary-light);
  transform: translateX(5px);
}

.footer-bottom {
  text-align: center;
  padding-top: 3rem;
  border-top: 1px solid var(--dark-border);
  color: var(--dark-text-light);
  font-size: 0.95rem;
}

/* Dashboard Styles */
.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2.5rem;
  margin: 3rem 0;
}

.stat-card {
  background: var(--dark-card);
  border-radius: 20px;
  padding: 2.5rem;
  text-align: center;
  border: 1px solid var(--dark-border);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card:hover {
  transform: translateY(-5px);
  border-color: var(--primary);
  box-shadow: var(--shadow-primary);
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--gradient-primary);
  border-radius: 20px 20px 0 0;
}

.stat-value {
  font-size: 3.5rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
  background: var(--gradient-primary);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.stat-label {
  font-size: 1.1rem;
  color: var(--dark-text-light);
  font-weight: 500;
}

/* Table Styles */
.table-container {
  overflow-x: auto;
  border-radius: 20px;
  border: 1px solid var(--dark-border);
  background: var(--dark-card);
  box-shadow: var(--shadow-lg);
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  background: var(--gradient-dark);
  color: var(--white);
  font-weight: 600;
  text-align: left;
  padding: 1.5rem;
  border-bottom: 1px solid var(--dark-border);
  font-size: 1rem;
}

.table td {
  padding: 1.5rem;
  border-bottom: 1px solid var(--dark-border);
  color: var(--dark-text);
  font-weight: 500;
}

.table tr:hover {
  background: rgba(99, 102, 241, 0.05);
}

.table tr:last-child td {
  border-bottom: none;
}

/* Utility Classes */
.text-center { text-align: center; }
.mt-1 { margin-top: 1rem; }
.mt-2 { margin-top: 2rem; }
.mt-3 { margin-top: 3rem; }
.mt-4 { margin-top: 4rem; }
.mt-5 { margin-top: 5rem; }
.mb-1 { margin-bottom: 1rem; }
.mb-2 { margin-bottom: 2rem; }
.mb-3 { margin-bottom: 3rem; }
.mb-4 { margin-bottom: 4rem; }
.mb-5 { margin-bottom: 5rem; }
.flex { display: flex; }
.flex-col { flex-direction: column; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.gap-1 { gap: 1rem; }
.gap-2 { gap: 2rem; }
.gap-3 { gap: 3rem; }
.gap-4 { gap: 4rem; }
.w-full { width: 100%; }
.hidden { display: none; }

/* Grid Utilities */
.grid {
  display: grid;
}

.grid-cols-2 {
  grid-template-columns: repeat(2, 1fr);
}

.grid-cols-3 {
  grid-template-columns: repeat(3, 1fr);
}

.grid-cols-4 {
  grid-template-columns: repeat(4, 1fr);
}

/* Animation */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.animate-fadeIn {
  animation: fadeIn 0.8s ease-out;
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}

/* Responsive */
@media (max-width: 1024px) {
  .hero h1 { font-size: 3.5rem; }
  .grid-cols-3 { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 768px) {
  .hero h1 { font-size: 2.8rem; }
  .features-grid { grid-template-columns: 1fr; }
  .grid-cols-2, .grid-cols-3, .grid-cols-4 { grid-template-columns: 1fr; }
  .nav { display: none; }
  .header-content { flex-direction: column; height: auto; padding: 1.5rem; gap: 1.5rem; }
  .container { padding: 0 1.5rem; }
  .hero { padding: 5rem 0 4rem; }
  .footer-content { grid-template-columns: 1fr; }
  .stat-value { font-size: 2.8rem; }
  .hero-subtitle { font-size: 1.3rem; }
  .card, .gradient-card, .success-card { padding: 2rem; }
}
`;

// MAIN APP COMPONENT
const GrievanceManagementPortal = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [grievances, setGrievances] = useState({});
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Mock data for grievances
  const mockGrievances = {
    'GMS-2024-12345': {
      ticketId: 'GMS-2024-12345',
      category: 'Information Technology',
      status: 'In Progress',
      description: 'Unable to access the company portal for the past 3 days. Tried resetting password multiple times but still facing login issues.',
      resolutionComment: 'Our IT team has identified the issue as a server-side authentication problem. We are currently working on a fix and expect resolution within 24 hours.',
      submittedBy: 'John Anderson',
      email: 'john.anderson@example.com',
      date: '2024-01-15'
    },
    'GMS-2024-67890': {
      ticketId: 'GMS-2024-67890',
      category: 'Human Resources',
      status: 'Resolved',
      description: 'Payroll discrepancy for the month of December. Salary credited was $500 less than expected.',
      resolutionComment: 'The payroll discrepancy has been identified as a calculation error. The corrected amount has been credited to your account.',
      submittedBy: 'Sarah Mitchell',
      email: 'sarah.m@example.com',
      date: '2024-01-10'
    },
    'GMS-2024-54321': {
      ticketId: 'GMS-2024-54321',
      category: 'Facilities',
      status: 'Open',
      description: 'AC not working in conference room B for the past week. Multiple complaints from team members.',
      resolutionComment: '',
      submittedBy: 'Robert Chen',
      email: 'robert.chen@example.com',
      date: '2024-01-18'
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleGrievanceSubmit = (newGrievance) => {
    const ticketId = `GMS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const grievanceWithId = {
      ...newGrievance,
      ticketId,
      status: 'Open',
      date: new Date().toISOString().split('T')[0]
    };
    
    setGrievances(prev => ({
      ...prev,
      [ticketId]: grievanceWithId
    }));
    
    return ticketId;
  };

  const handleAdminLogin = () => {
    setIsAdminLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setCurrentPage('home');
  };

  const updateGrievanceStatus = (ticketId, status, resolution = '') => {
    setGrievances(prev => ({
      ...prev,
      [ticketId]: {
        ...prev[ticketId],
        status,
        resolutionComment: resolution
      }
    }));
  };

  const allGrievances = { ...mockGrievances, ...grievances };

  // Header Component
  const Header = () => {
    const navItems = [
      { id: 'home', label: 'Home', icon: '🏠' },
      { id: 'submit', label: 'Submit Grievance', icon: '📝' },
      { id: 'status', label: 'Check Status', icon: '🔍' },
      // Removed the duplicate 'Admin Login' from here
    ];

    return (
      <header className="header">
        <div className="container">
          <div className="header-content">
            {/* Logo Section */}
            <div className="logo" onClick={() => handlePageChange('home')}>
              <div className="logo-icon">⚖️</div>
              <div className="logo-text">
                <h1>Grievance Portal</h1>
                <p>Professional Management System</p>
              </div>
            </div>
            
            {/* Navigation Links - Centered */}
            <div className="nav" style={{ flex: 1, justifyContent: 'center' }}>
              {navItems.map(item => (
                <button
                  key={item.id}
                  className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
                  onClick={() => handlePageChange(item.id)}
                >
                  <span className="animate-float" style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
            
            {/* Admin Button - Right Aligned */}
            <button 
              className="btn btn-primary" 
              onClick={() => handlePageChange(isAdminLoggedIn ? 'dashboard' : 'admin')}
              style={{ padding: '0.8rem 1.5rem', minWidth: '160px' }}
            >
              {isAdminLoggedIn ? '📊 Dashboard' : '🔐 Admin Login'}
            </button>
          </div>
        </div>
      </header>
    );
  };
  // Home Page Component
  const HomePage = () => {
    return (
      <section id="home-page" className="animate-fadeIn">
        <div className="hero">
          <div className="container">
            <h1>Welcome to Grievance Management Portal</h1>
            <p className="hero-subtitle">
              Submit, track, and resolve grievances in a transparent and efficient way.
            </p>
            <p className="hero-description">
              Replace manual processes with our lightweight digital solution. Our platform ensures 
              every concern is heard, tracked, and resolved with complete transparency and efficiency.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', marginTop: '2rem', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => handlePageChange('submit')}>
                <span>📝</span> Submit New Grievance
              </button>
              <button className="btn btn-success" onClick={() => handlePageChange('status')}>
                <span>🔍</span> Check Status
              </button>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3 className="mb-2">Fast Processing</h3>
              <p>Average resolution time under 48 hours with automated workflow and priority routing.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3 className="mb-2">Secure & Confidential</h3>
              <p>End-to-end encryption ensures your data remains private and secure throughout the process.</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3 className="mb-2">Real-time Tracking</h3>
              <p>Monitor your grievance status in real-time with detailed progress updates and notifications.</p>
            </div>
          </div>

          <div className="gradient-card mt-5">
            <h2 className="text-center mb-4" style={{ fontSize: '2.5rem' }}>How Our System Works</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                {/* Fixed: Merged styles into one object */}
                <div className="animate-float" style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>1️⃣</div>
                <h4 className="mb-2" style={{ fontSize: '1.5rem' }}>Submit</h4>
                <p style={{ opacity: 0.9 }}>Fill out our simple grievance form with all necessary details.</p>
              </div>
              <div className="text-center">
                {/* Fixed: Merged styles into one object */}
                <div className="animate-float" style={{ fontSize: '3.5rem', marginBottom: '1.5rem', animationDelay: '0.2s' }}>2️⃣</div>
                <h4 className="mb-2" style={{ fontSize: '1.5rem' }}>Track</h4>
                <p style={{ opacity: 0.9 }}>Receive a unique ticket ID and monitor progress in real-time.</p>
              </div>
              <div className="text-center">
                {/* Fixed: Merged styles into one object */}
                <div className="animate-float" style={{ fontSize: '3.5rem', marginBottom: '1.5rem', animationDelay: '0.4s' }}>3️⃣</div>
                <h4 className="mb-2" style={{ fontSize: '1.5rem' }}>Resolve</h4>
                <p style={{ opacity: 0.9 }}>Get notified when resolved with detailed resolution comments.</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-5">
            <div className="card">
              <h3 className="mb-3">Why Choose Our Platform?</h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <li className="mb-3" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>
                  <div>
                    <strong>Completely digital process</strong>
                    <p style={{ color: 'var(--dark-text-light)', marginTop: '0.3rem' }}>No paperwork, fully automated workflow</p>
                  </div>
                </li>
                <li className="mb-3" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>
                  <div>
                    <strong>Transparent status updates</strong>
                    <p style={{ color: 'var(--dark-text-light)', marginTop: '0.3rem' }}>Real-time notifications and progress tracking</p>
                  </div>
                </li>
                <li className="mb-3" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>
                  <div>
                    <strong>Detailed analytics</strong>
                    <p style={{ color: 'var(--dark-text-light)', marginTop: '0.3rem' }}>Comprehensive reporting and insights</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="success-card">
              <div className="text-center">
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📈</div>
                <h3 style={{ fontSize: '2rem', marginBottom: '1rem' }}>98% Resolution Rate</h3>
                <p style={{ opacity: 0.9 }}>High satisfaction across organizations</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Submit Page Component
  const SubmitPage = () => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      category: '',
      description: ''
    });
    const [submitted, setSubmitted] = useState(false);
    const [ticketId, setTicketId] = useState('');

    const handleChange = (e) => {
      const { id, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [id]: value
      }));
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      
      const newTicketId = handleGrievanceSubmit(formData);
      setTicketId(newTicketId);
      setSubmitted(true);
      
      setFormData({
        name: '',
        email: '',
        category: '',
        description: ''
      });
    };

    const resetForm = () => {
      setSubmitted(false);
      setTicketId('');
    };

    if (submitted) {
      return (
        <section id="submit-page" className="animate-fadeIn">
          <div className="container" style={{ maxWidth: '800px' }}>
            <div className="success-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '2rem' }}>🎉</div>
              <h2 style={{ fontSize: '2.5rem' }}>Submission Successful!</h2>
              <p className="mb-3" style={{ fontSize: '1.2rem', opacity: 0.9 }}>
                Your grievance has been submitted successfully and is now in our system.
              </p>
              
              <div className="card mb-4" style={{ background: 'rgba(255, 255, 255, 0.1)', border: 'none' }}>
                <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem', opacity: 0.9 }}>Your Ticket ID:</p>
                <h3 style={{ color: 'var(--white)', fontSize: '3rem', margin: '1.5rem 0', fontWeight: '800', letterSpacing: '2px' }}>
                  {ticketId}
                </h3>
                <p style={{ fontSize: '1rem', opacity: 0.8 }}>
                  Save this ID to track your grievance status
                </p>
              </div>
              
              <div className="flex gap-3 justify-center mt-5">
                <button className="btn btn-outline" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', color: 'white' }} onClick={() => handlePageChange('status')}>
                  🔍 Check Status
                </button>
                <button className="btn btn-outline" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', color: 'white' }} onClick={resetForm}>
                  📝 Submit Another
                </button>
                <button className="btn btn-outline" style={{ borderColor: 'rgba(255, 255, 255, 0.3)', color: 'white' }} onClick={() => handlePageChange('home')}>
                  🏠 Back to Home
                </button>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section id="submit-page" className="animate-fadeIn">
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="card">
            <div className="text-center mb-5">
              <h2 style={{ fontSize: '2.5rem' }}>Submit a Grievance</h2>
              <p className="mb-3" style={{ color: 'var(--dark-text-light)', fontSize: '1.1rem' }}>
                Fill out the form below to submit your grievance. All information is kept confidential.
              </p>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">📝 Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  id="name" 
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">📧 Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  id="email" 
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">🏷️ Category</label>
                <select 
                  className="form-select" 
                  id="category" 
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a category</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Facilities & Infrastructure">Facilities & Infrastructure</option>
                  <option value="Finance & Accounts">Finance & Accounts</option>
                  <option value="General Complaint">General Complaint</option>
                  <option value="Safety & Security">Safety & Security</option>
                  <option value="Quality Assurance">Quality Assurance</option>
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">📄 Description</label>
                <textarea 
                  className="form-textarea" 
                  id="description" 
                  placeholder="Please describe your grievance in detail. Include dates, times, and any relevant information that can help us understand and resolve your concern."
                  value={formData.description}
                  onChange={handleChange}
                  required
                  rows="6"
                />
              </div>
              
              <div className="flex gap-3 mt-5">
                <button type="submit" className="btn btn-primary">
                  📤 Submit Grievance
                </button>
                <button type="button" className="btn btn-outline" onClick={() => handlePageChange('home')}>
                  ← Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    );
  };

  // Status Page Component
  const StatusPage = () => {
    const [ticketId, setTicketId] = useState('');
    const [statusResult, setStatusResult] = useState(null);
    const [showResult, setShowResult] = useState(false);

    const getStatusBadgeClass = (status) => {
      switch(status) {
        case 'Open': return 'badge-open';
        case 'In Progress': return 'badge-progress';
        case 'Resolved': return 'badge-resolved';
        default: return 'badge-open';
      }
    };

    const handleCheckStatus = (e) => {
      e.preventDefault();
      const grievance = allGrievances[ticketId];
      
      if (grievance) {
        setStatusResult(grievance);
        setShowResult(true);
      } else {
        alert('No grievance found with this Ticket ID. Please check and try again.');
      }
    };

    const loadDemo = (demoId) => {
      setTicketId(demoId);
      const grievance = allGrievances[demoId];
      if (grievance) {
        setStatusResult(grievance);
        setShowResult(true);
      }
    };

    const clearStatus = () => {
      setTicketId('');
      setShowResult(false);
      setStatusResult(null);
    };

    return (
      <section id="status-page" className="animate-fadeIn">
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="card">
            <div className="text-center mb-5">
              <h2 style={{ fontSize: '2.5rem' }}>Check Grievance Status</h2>
              <p className="mb-3" style={{ color: 'var(--dark-text-light)', fontSize: '1.1rem' }}>
                Enter your Ticket ID to check the current status of your grievance.
              </p>
            </div>
            
            <form onSubmit={handleCheckStatus}>
              <div className="form-group">
                <label className="form-label">🎫 Ticket ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter your Ticket ID (e.g., GMS-2024-12345)"
                  value={ticketId}
                  onChange={(e) => setTicketId(e.target.value)}
                  required
                />
              </div>
              
              <button type="submit" className="btn btn-primary w-full">
                🔍 Check Status
              </button>
            </form>
            
            <div className="mt-5">
              <p className="mb-3" style={{ fontWeight: '500', color: 'var(--dark-text-light)' }}>Try Demo Ticket IDs:</p>
              <div className="flex gap-3">
                <button className="btn btn-outline" onClick={() => loadDemo('GMS-2024-12345')}>
                  GMS-2024-12345
                </button>
                <button className="btn btn-outline" onClick={() => loadDemo('GMS-2024-67890')}>
                  GMS-2024-67890
                </button>
                <button className="btn btn-outline" onClick={() => loadDemo('GMS-2024-54321')}>
                  GMS-2024-54321
                </button>
              </div>
            </div>
            
            {showResult && statusResult && (
              <div className="mt-8">
                <div className="flex justify-between items-center mb-5">
                  <h3 style={{ fontSize: '1.8rem' }}>Grievance Details</h3>
                  <span className={`badge ${getStatusBadgeClass(statusResult.status)}`}>
                    {statusResult.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="card">
                    <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Ticket ID</p>
                    <p style={{ fontWeight: 'bold', fontSize: '1.3rem', color: 'var(--primary-light)' }}>{statusResult.ticketId}</p>
                  </div>
                  <div className="card">
                    <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Category</p>
                    <p style={{ fontWeight: 'bold', fontSize: '1.3rem' }}>{statusResult.category}</p>
                  </div>
                </div>
                
                <div className="card mb-5">
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '1rem' }}>Description</p>
                  <p style={{ lineHeight: '1.6', fontSize: '1.1rem' }}>{statusResult.description}</p>
                </div>
                
                {statusResult.resolutionComment && (
                  <div className="card mb-5" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--success)', marginBottom: '1rem', fontWeight: '500' }}>
                      Resolution Comment
                    </p>
                    <p style={{ lineHeight: '1.6', fontSize: '1.1rem' }}>{statusResult.resolutionComment}</p>
                  </div>
                )}
                
                <div className="flex gap-3">
                  <button className="btn btn-outline" onClick={clearStatus}>
                    🔄 Check Another
                  </button>
                  <button className="btn btn-primary" onClick={() => handlePageChange('submit')}>
                    📝 Submit New
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };

  // Admin Login Page Component
  const AdminPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);

    const handleLogin = (e) => {
      e.preventDefault();
      
      if (email === 'admin@gms.com' && password === 'admin123') {
        handleAdminLogin();
      } else {
        setError(true);
      }
    };

    return (
      <section id="admin-page" className="animate-fadeIn">
        <div className="container" style={{ maxWidth: '500px' }}>
          <div className="gradient-card">
            <div className="text-center mb-6">
              <div style={{ 
                width: '90px', 
                height: '90px', 
                background: 'rgba(255, 255, 255, 0.2)', 
                borderRadius: '50%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                margin: '0 auto 2rem', 
                color: 'white', 
                fontSize: '2.5rem',
                border: '3px solid rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(10px)'
              }}>
                🔐
              </div>
              <h2 style={{ fontSize: '2.2rem' }}>Admin Login</h2>
              <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>Access the grievance management dashboard</p>
            </div>
            
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" style={{ color: 'white' }}>📧 Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', borderColor: 'rgba(255, 255, 255, 0.2)' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@gms.com" 
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label" style={{ color: 'white' }}>🔒 Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  style={{ background: 'rgba(255, 255, 255, 0.1)', color: 'white', borderColor: 'rgba(255, 255, 255, 0.2)' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  required
                />
              </div>
              
              {error && (
                <div style={{ 
                  background: 'rgba(239, 68, 68, 0.2)', 
                  color: '#ff6b6b', 
                  padding: '1.2rem', 
                  borderRadius: '12px', 
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                  fontWeight: '500',
                  border: '1px solid rgba(239, 68, 68, 0.3)'
                }}>
                  Invalid credentials. Please try again.
                </div>
              )}
              
              <button type="submit" className="btn w-full mb-4" style={{ background: 'white', color: 'var(--primary)', fontSize: '1.1rem' }}>
                Login to Dashboard
              </button>
              
              <div className="card" style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                <p style={{ color: 'white', fontWeight: '600', marginBottom: '0.8rem' }}>Demo Credentials:</p>
                <p style={{ color: 'white', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>📧</span> Email: admin@gms.com
                </p>
                <p style={{ color: 'white', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>🔒</span> Password: admin123
                </p>
              </div>
            </form>
            
            <div className="text-center mt-5">
              <button 
                className="btn btn-outline" 
                style={{ borderColor: 'rgba(255, 255, 255, 0.3)', color: 'white' }}
                onClick={() => handlePageChange('home')}
              >
                ← Back to Home
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Dashboard Page Component
  const DashboardPage = () => {
    const [selectedGrievance, setSelectedGrievance] = useState(null);
    const [statusFilter, setStatusFilter] = useState('All');
    const [resolutionText, setResolutionText] = useState('');

    const getStatusBadgeClass = (status) => {
      switch(status) {
        case 'Open': return 'badge-open';
        case 'In Progress': return 'badge-progress';
        case 'Resolved': return 'badge-resolved';
        default: return 'badge-open';
      }
    };

    const handleUpdateStatus = (ticketId, status) => {
      updateGrievanceStatus(ticketId, status, resolutionText);
      setSelectedGrievance(null);
      setResolutionText('');
    };

    const handleViewDetails = (ticketId) => {
      setSelectedGrievance(allGrievances[ticketId]);
    };

    const grievanceArray = Object.values(allGrievances);
    
    const filteredGrievances = statusFilter === 'All' 
      ? grievanceArray 
      : grievanceArray.filter(g => g.status === statusFilter);

    const stats = {
      total: grievanceArray.length,
      open: grievanceArray.filter(g => g.status === 'Open').length,
      progress: grievanceArray.filter(g => g.status === 'In Progress').length,
      resolved: grievanceArray.filter(g => g.status === 'Resolved').length
    };

    if (selectedGrievance) {
      return (
        <section id="dashboard-page" className="animate-fadeIn">
          <div className="container">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h1 style={{ fontSize: '2.5rem' }}>Grievance Details</h1>
                <p style={{ color: 'var(--dark-text-light)' }}>Manage and update grievance information</p>
              </div>
              <button className="btn btn-outline" onClick={() => setSelectedGrievance(null)}>
                ← Back to List
              </button>
            </div>
            
            <div className="card">
              <div className="flex justify-between items-center mb-5">
                <h3 style={{ fontSize: '1.8rem' }}>Ticket: {selectedGrievance.ticketId}</h3>
                <span className={`badge ${getStatusBadgeClass(selectedGrievance.status)}`}>
                  {selectedGrievance.status}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="card">
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Submitted By</p>
                  <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{selectedGrievance.submittedBy}</p>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Email</p>
                  <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{selectedGrievance.email}</p>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Category</p>
                  <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{selectedGrievance.category}</p>
                </div>
                <div className="card">
                  <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '0.5rem' }}>Date</p>
                  <p style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{selectedGrievance.date}</p>
                </div>
              </div>
              
              <div className="card mb-5">
                <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '1rem' }}>Description</p>
                <p style={{ lineHeight: '1.6', fontSize: '1.1rem' }}>{selectedGrievance.description}</p>
              </div>
              
              {selectedGrievance.resolutionComment && (
                <div className="card mb-5" style={{ background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                  <p style={{ fontSize: '0.9rem', color: 'var(--success)', marginBottom: '1rem', fontWeight: '500' }}>
                    Current Resolution
                  </p>
                  <p style={{ lineHeight: '1.6', fontSize: '1.1rem' }}>{selectedGrievance.resolutionComment}</p>
                </div>
              )}
              
              <div className="card mb-5">
                <p style={{ fontSize: '0.9rem', color: 'var(--dark-text-light)', marginBottom: '1rem', fontWeight: '500' }}>
                  Update Status
                </p>
                <div className="flex gap-3 mb-4">
                  <button 
                    className={`btn ${selectedGrievance.status === 'Open' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleUpdateStatus(selectedGrievance.ticketId, 'Open')}
                  >
                    Mark as Open
                  </button>
                  <button 
                    className={`btn ${selectedGrievance.status === 'In Progress' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleUpdateStatus(selectedGrievance.ticketId, 'In Progress')}
                  >
                    Mark as In Progress
                  </button>
                  <button 
                    className={`btn ${selectedGrievance.status === 'Resolved' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => handleUpdateStatus(selectedGrievance.ticketId, 'Resolved')}
                  >
                    Mark as Resolved
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label className="form-label">Resolution Comment (Optional)</label>
                <textarea 
                  className="form-textarea" 
                  placeholder="Enter resolution details or follow-up notes..."
                  value={resolutionText}
                  onChange={(e) => setResolutionText(e.target.value)}
                  rows="3"
                />
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section id="dashboard-page" className="animate-fadeIn">
        <div className="container">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 style={{ fontSize: '2.8rem' }}>Admin Dashboard</h1>
              <p style={{ color: 'var(--dark-text-light)', fontSize: '1.1rem' }}>Manage all grievances in one place</p>
            </div>
            <button className="btn btn-outline" onClick={handleAdminLogout}>
              ← Logout
            </button>
          </div>
          
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">Total Grievances</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.open}</div>
              <div className="stat-label">Open Cases</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.progress}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.resolved}</div>
              <div className="stat-label">Resolved</div>
            </div>
          </div>
          
          <div className="card mt-5">
            <div className="flex justify-between items-center mb-5">
              <h3 style={{ fontSize: '1.8rem' }}>Grievance Management</h3>
              <div className="flex gap-3">
                <select 
                  className="form-select" 
                  style={{ width: '200px' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button className="btn btn-primary" onClick={() => setStatusFilter('All')}>
                  Refresh
                </button>
              </div>
            </div>
            
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Ticket ID</th>
                    <th>Category</th>
                    <th>Submitted By</th>
                    <th>Created</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGrievances.map(grievance => (
                    <tr key={grievance.ticketId}>
                      <td style={{ fontWeight: '600', color: 'var(--primary-light)' }}>{grievance.ticketId}</td>
                      <td>{grievance.category}</td>
                      <td>{grievance.submittedBy}</td>
                      <td>{grievance.date}</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(grievance.status)}`}>
                          {grievance.status}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-outline" 
                          style={{ padding: '0.7rem 1.2rem', fontSize: '0.95rem' }}
                          onClick={() => handleViewDetails(grievance.ticketId)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Footer Component
  const Footer = () => {
    return (
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Grievance Portal</h3>
              <p>
                A professional and efficient platform for grievance resolution. 
                Empowering organizations to handle complaints with digital efficiency 
                and complete transparency.
              </p>
            </div>
            
            <div className="footer-section">
              <h3>Quick Links</h3>
              <a href="#home" onClick={(e) => { e.preventDefault(); handlePageChange('home'); }}>
                <span>🏠</span> Home
              </a>
              <a href="#submit" onClick={(e) => { e.preventDefault(); handlePageChange('submit'); }}>
                <span>📝</span> Submit Grievance
              </a>
              <a href="#status" onClick={(e) => { e.preventDefault(); handlePageChange('status'); }}>
                <span>🔍</span> Check Status
              </a>
              <a href="#admin" onClick={(e) => { e.preventDefault(); handlePageChange('admin'); }}>
                <span>🔐</span> Admin Login
              </a>
            </div>
            
            <div className="footer-section">
              <h3>Contact Support</h3>
              <a href="mailto:support@grievance-portal.com">
                <span>📧</span> support@grievance-portal.com
              </a>
              <a href="tel:+15551234567">
                <span>📞</span> +1 (555) 123-4567
              </a>
              <p><span>🕒</span> Mon-Fri: 9AM-6PM EST</p>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>© 2024 Grievance Management Portal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    );
  };

  // Render the appropriate page
  const renderPage = () => {
    switch(currentPage) {
      case 'home':
        return <HomePage />;
      case 'submit':
        return <SubmitPage />;
      case 'status':
        return <StatusPage />;
      case 'admin':
        return <AdminPage />;
      case 'dashboard':
        if (!isAdminLoggedIn) {
          return <AdminPage />;
        }
        return <DashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="App">
      <style>{styles}</style>
      <Header />
      <main id="content">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
};

export default GrievanceManagementPortal;