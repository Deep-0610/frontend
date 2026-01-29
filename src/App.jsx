import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import StaffDashboard from './components/StaffDashboard.jsx';
import InspectionPage from './components/InspectionPage.jsx';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('login');
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const role = localStorage.getItem('user_role');
    const username = localStorage.getItem('username');
    
    if (token && role) {
      setIsLoggedIn(true);
      setUserRole(role);
      setUserName(username);
      if (role === 'STAFF') {
        setCurrentPage('staff-dashboard');
      } else {
        setCurrentPage('inspection');
      }
    }
  }, []);

  const handleLogin = (token, role, username) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user_role', role);
    localStorage.setItem('username', username);
    setIsLoggedIn(true);
    setUserRole(role);
    setUserName(username);
    
    if (role === 'STAFF') {
      setCurrentPage('staff-dashboard');
    } else {
      setCurrentPage('inspection');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
    setUserRole(null);
    setUserName(null);
    setCurrentPage('login');
  };

  return (
    <div className="App">
      <nav className="navbar">
        <h1>📚 Item Library Manager</h1>
        {isLoggedIn && (
          <div className="nav-right">
            <span>Welcome, {userName}! ({userRole})</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        )}
      </nav>

      <div className="container">
        {!isLoggedIn ? (
          <div className="auth-container">
            {currentPage === 'login' ? (
              <>
                <Login onLogin={handleLogin} />
                <p className="switch-auth">
                  Don't have an account? 
                  <button 
                    onClick={() => setCurrentPage('register')}
                    className="link-btn"
                  >
                    Register here
                  </button>
                </p>
              </>
            ) : (
              <>
                <Register onRegister={() => setCurrentPage('login')} />
                <p className="switch-auth">
                  Already have an account? 
                  <button 
                    onClick={() => setCurrentPage('login')}
                    className="link-btn"
                  >
                    Login here
                  </button>
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            {userRole === 'STAFF' ? (
              <StaffDashboard onLogout={handleLogout} />
            ) : (
              <InspectionPage userName={userName} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default App;
