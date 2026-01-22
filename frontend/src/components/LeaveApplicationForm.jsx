import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import './LeaveApplicationForm.css';

const LeaveApplicationForm = ({ onSubmit, onCancel }) => {
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.leaves);
  const [formData, setFormData] = useState({
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const calculateDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  return (
    <form onSubmit={handleSubmit} className="leave-form">
      <h3 className="form-title">Apply for Leave</h3>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-group">
        <label className="form-label">Leave Type *</label>
        <select
          name="leaveType"
          className="form-select"
          value={formData.leaveType}
          onChange={handleChange}
          required
        >
          <option value="casual">Casual Leave</option>
          <option value="sick">Sick Leave</option>
          <option value="earned">Earned Leave</option>
        </select>
      </div>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Start Date *</label>
          <input
            type="date"
            name="startDate"
            className="form-input"
            value={formData.startDate}
            onChange={handleChange}
            required
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div className="form-group">
          <label className="form-label">End Date *</label>
          <input
            type="date"
            name="endDate"
            className="form-input"
            value={formData.endDate}
            onChange={handleChange}
            required
            min={formData.startDate || new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {formData.startDate && formData.endDate && (
        <div className="form-group">
          <p className="days-info">Total Days: {calculateDays()}</p>
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Reason *</label>
        <textarea
          name="reason"
          className="form-textarea"
          value={formData.reason}
          onChange={handleChange}
          required
          placeholder="Enter reason for leave"
          rows="4"
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Submitting...' : 'Submit Request'}
        </button>
      </div>
    </form>
  );
};

export default LeaveApplicationForm;
