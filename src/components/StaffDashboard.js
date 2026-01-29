import React, { useState, useEffect } from 'react';
import api from '../api';

function StaffDashboard() {
  const [items, setItems] = useState([]);
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('items');
  const [selectedItem, setSelectedItem] = useState(null);
  const [inspectionData, setInspectionData] = useState({
    conditionRating: 3,
    notes: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [itemsRes, requestsRes] = await Promise.all([
        api.get('items/'),
        api.get('borrow-requests/'),
      ]);
      setItems(itemsRes.data);
      setBorrowRequests(requestsRes.data);
    } catch (err) {
      setError('Failed to fetch data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInspectItem = (item) => {
    setSelectedItem(item);
    setInspectionData({ conditionRating: 3, notes: '' });
  };

  const submitInspection = async () => {
    try {
      await api.post('inspection-reports/submit_report/', {
        item_id: selectedItem.id,
        condition_rating: parseInt(inspectionData.conditionRating),
        notes: inspectionData.notes,
      });
      setSelectedItem(null);
      setError('');
      fetchData();
    } catch (err) {
      setError('Failed to submit inspection');
      console.error(err);
    }
  };

  const handleBorrowRequest = async (requestId, action) => {
    try {
      const endpoint = action === 'approve' 
        ? `borrow-requests/${requestId}/approve/`
        : `borrow-requests/${requestId}/return_item/`;
      
      await api.post(endpoint);
      fetchData();
    } catch (err) {
      setError(`Failed to ${action} request`);
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="staff-dashboard">
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          📦 Items to Inspect
        </button>
        <button 
          className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          🔄 Borrow Requests
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {activeTab === 'items' && (
        <div className="items-section">
          <h2>Items Pending Inspection</h2>
          {selectedItem ? (
            <div className="inspection-form">
              <h3>Inspecting: {selectedItem.name}</h3>
              <p><strong>Category:</strong> {selectedItem.category}</p>
              <p><strong>Description:</strong> {selectedItem.description}</p>
              
              <div className="form-group">
                <label>Condition Rating (1-5):</label>
                <select 
                  value={inspectionData.conditionRating}
                  onChange={(e) => setInspectionData({...inspectionData, conditionRating: e.target.value})}
                >
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>
                      {n} - {n <= 2 ? 'Poor' : n === 3 ? 'Fair' : 'Good'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Notes:</label>
                <textarea
                  value={inspectionData.notes}
                  onChange={(e) => setInspectionData({...inspectionData, notes: e.target.value})}
                  placeholder="Add any inspection notes..."
                />
              </div>

              <div className="button-group">
                <button onClick={submitInspection} className="btn-primary">
                  Submit Inspection
                </button>
                <button onClick={() => setSelectedItem(null)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="items-list">
              {items.filter(item => item.status === 'PENDING_VERIFICATION').map(item => (
                <div key={item.id} className="item-card">
                  <div className="item-info">
                    <h4>{item.name}</h4>
                    <p><strong>Category:</strong> {item.category}</p>
                    <p><strong>Type:</strong> {item.ownership_type}</p>
                    <p><strong>Owner:</strong> {item.owner.username}</p>
                  </div>
                  <button 
                    onClick={() => handleInspectItem(item)}
                    className="btn-primary"
                  >
                    Inspect Item
                  </button>
                </div>
              ))}
              {items.filter(item => item.status === 'PENDING_VERIFICATION').length === 0 && (
                <p className="empty-state">No items pending inspection</p>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="requests-section">
          <h2>Borrow Requests</h2>
          <div className="requests-list">
            {borrowRequests.map(request => (
              <div key={request.id} className="request-card">
                <div className="request-info">
                  <h4>{request.item.name}</h4>
                  <p><strong>Borrower:</strong> {request.borrower.username}</p>
                  <p><strong>Status:</strong> <span className={`status ${request.status.toLowerCase()}`}>{request.status}</span></p>
                  {request.due_date && <p><strong>Due Date:</strong> {new Date(request.due_date).toLocaleDateString()}</p>}
                </div>
                <div className="action-buttons">
                  {request.status === 'PENDING' && (
                    <>
                      <button 
                        onClick={() => handleBorrowRequest(request.id, 'approve')}
                        className="btn-approve"
                      >
                        ✅ Approve
                      </button>
                    </>
                  )}
                  {request.status === 'APPROVED' && (
                    <button 
                      onClick={() => handleBorrowRequest(request.id, 'return')}
                      className="btn-return"
                    >
                      ↩️ Return
                    </button>
                  )}
                </div>
              </div>
            ))}
            {borrowRequests.length === 0 && (
              <p className="empty-state">No borrow requests</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default StaffDashboard;
