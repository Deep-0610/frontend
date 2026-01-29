import React, { useState } from 'react';
import api from '../api';

function InspectionPage() {
  const [itemId, setItemId] = useState('');
  const [conditionRating, setConditionRating] = useState(1);
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inspection-reports/submit_report/', { item_id: itemId, condition_rating: conditionRating, notes });
      alert('Inspection report submitted');
    } catch (error) {
      alert('Failed to submit report');
    }
  };

  return (
    <div>
      <h2>Inspection Page</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Item ID" value={itemId} onChange={(e) => setItemId(e.target.value)} required />
        <select value={conditionRating} onChange={(e) => setConditionRating(e.target.value)}>
          {[1,2,3,4,5].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <textarea placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <button type="submit">Submit Report</button>
      </form>
    </div>
  );
}

export default InspectionPage;
