import React, { useState, useEffect } from 'react';
import api from '../api';

function InspectionPage({ userName }) {
  const [items, setItems] = useState([]);
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-items');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: '',
    description: '',
    ownership_type: 'SELL',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const handleAddItem = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('items/', newItem);
      setSuccess('Item added successfully!');
      setNewItem({ name: '', category: '', description: '', ownership_type: 'SELL' });
      setShowAddForm(false);
      fetchData();
    } catch (err) {
      setError('Failed to add item');
      console.error(err);
    }
  };

  const handleCreateBorrowRequest = async (itemId) => {
    try {
      await api.post('borrow-requests/', { item_id: itemId });
      setSuccess('Borrow request created successfully!');
      fetchData();
    } catch (err) {
      setError('Failed to create borrow request');
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'PENDING_VERIFICATION': '#ff9800',
      'APPROVED': '#4caf50',
      'AVAILABLE': '#4caf50',
      'RESERVED': '#2196f3',
      'CHECKED_OUT': '#f44336',
      'RETURNED': '#9c27b0',
      'REJECTED': '#f44336',
    };
    return colors[status] || '#666';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="customer-dashboard">
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'my-items' ? 'active' : ''}`}
          onClick={() => setActiveTab('my-items')}
        >
          📦 My Items
        </button>
        <button 
          className={`tab ${activeTab === 'available' ? 'active' : ''}`}
          onClick={() => setActiveTab('available')}
        >
          🛍️ Available Items
        </button>
        <button 
          className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          📋 My Requests
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {activeTab === 'my-items' && (
        <div className="my-items-section">
          <div className="section-header">
            <h2>My Items</h2>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn-primary"
            >
              {showAddForm ? '✕ Close' : '+ Add New Item'}
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddItem} className="add-item-form">
              <div className="form-group">
                <label>Item Name:</label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  required
                  placeholder="e.g., Laptop, Book"
                />
              </div>

              <div className="form-group">
                <label>Category:</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                  required
                >
                  <option value="">Select a category</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Books">Books</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Sports">Sports Equipment</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Description:</label>
                <textarea
                  value={newItem.description}
                  onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                  required
                  placeholder="Describe your item..."
                />
              </div>

              <div className="form-group">
                <label>Ownership Type:</label>
                <select
                  value={newItem.ownership_type}
                  onChange={(e) => setNewItem({...newItem, ownership_type: e.target.value})}
                >
                  <option value="SELL">Sell</option>
                  <option value="EXCHANGE">Exchange</option>
                  <option value="SHARE">Share</option>
                </select>
              </div>

              <div className="button-group">
                <button type="submit" className="btn-primary">
                  Add Item
                </button>
                <button 
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="items-list">
            {items.filter(item => item.owner.username === userName).map(item => (
              <div key={item.id} className="item-card">
                <div className="item-header">
                  <h4>{item.name}</h4>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(item.status) }}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="item-info">
                  <p><strong>Category:</strong> {item.category}</p>
                  <p><strong>Type:</strong> {item.ownership_type}</p>
                  <p><strong>Description:</strong> {item.description}</p>
                  {item.condition_score && <p><strong>Condition Score:</strong> {item.condition_score}/5</p>}
                  <p><strong>Added:</strong> {new Date(item.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {items.filter(item => item.owner.username === userName).length === 0 && (
              <p className="empty-state">You haven't added any items yet. Click "Add New Item" to get started!</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'available' && (
        <div className="available-section">
          <h2>Available Items</h2>
          <div className="items-list">
            {items.filter(item => item.status === 'AVAILABLE' && item.owner.username !== userName).map(item => (
              <div key={item.id} className="item-card available-item">
                <div className="item-header">
                  <h4>{item.name}</h4>
                  <span className="status-badge" style={{ backgroundColor: '#4caf50' }}>
                    Available
                  </span>
                </div>
                <div className="item-info">
                  <p><strong>Category:</strong> {item.category}</p>
                  <p><strong>Owner:</strong> {item.owner.username}</p>
                  <p><strong>Type:</strong> {item.ownership_type}</p>
                  <p><strong>Description:</strong> {item.description}</p>
                  <p><strong>Condition:</strong> {item.condition_score ? `${item.condition_score}/5` : 'N/A'}</p>
                </div>
                <button 
                  onClick={() => handleCreateBorrowRequest(item.id)}
                  className="btn-primary"
                >
                  Request to {item.ownership_type === 'SELL' ? 'Buy' : 'Borrow'}
                </button>
              </div>
            ))}
            {items.filter(item => item.status === 'AVAILABLE' && item.owner.username !== userName).length === 0 && (
              <p className="empty-state">No available items at the moment</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="requests-section">
          <h2>My Borrow Requests</h2>
          <div className="requests-list">
            {borrowRequests.map(request => (
              <div key={request.id} className="request-card">
                <div className="request-header">
                  <h4>{request.item.name}</h4>
                  <span className={`status-badge ${request.status.toLowerCase()}`}>
                    {request.status}
                  </span>
                </div>
                <div className="request-info">
                  <p><strong>Owner:</strong> {request.item.owner.username}</p>
                  <p><strong>Type:</strong> {request.item.ownership_type}</p>
                  {request.due_date && <p><strong>Due Date:</strong> {new Date(request.due_date).toLocaleDateString()}</p>}
                  <p><strong>Requested:</strong> {new Date(request.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {borrowRequests.length === 0 && (
              <p className="empty-state">You haven't made any requests yet</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default InspectionPage;
