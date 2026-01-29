import React from 'react';
import { Link } from 'react-router-dom';

function StaffDashboard() {
  return (
    <div>
      <h2>Staff Dashboard</h2>
      <Link to="/inspection">Inspection</Link>
    </div>
  );
}

export default StaffDashboard;
