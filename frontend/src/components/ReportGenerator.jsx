import { useState } from 'react';
import axios from 'axios';
import './ReportGenerator.css';

const ReportGenerator = () => {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: '',
    leaveType: '',
    status: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const generateReport = async (format) => {
    setIsGenerating(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.leaveType) params.append('leaveType', filters.leaveType);
      if (filters.status) params.append('status', filters.status);

      const response = await axios.get(`/api/reports/${format}?${params.toString()}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leave_report_${new Date().toISOString().split('T')[0]}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Error generating report: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="report-generator">
      <div className="report-filters">
        <h4>Filter Options</h4>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              name="startDate"
              className="form-input"
              value={filters.startDate}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              name="endDate"
              className="form-input"
              value={filters.endDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Leave Type</label>
            <select name="leaveType" className="form-select" value={filters.leaveType} onChange={handleChange}>
              <option value="">All Types</option>
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="earned">Earned</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select name="status" className="form-select" value={filters.status} onChange={handleChange}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Employee ID (Optional)</label>
          <input
            type="text"
            name="employeeId"
            className="form-input"
            value={filters.employeeId}
            onChange={handleChange}
            placeholder="Filter by specific employee"
          />
        </div>
      </div>

      <div className="report-actions">
        <button
          className="btn btn-success"
          onClick={() => generateReport('excel')}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Export to Excel'}
        </button>
        <button
          className="btn btn-danger"
          onClick={() => generateReport('pdf')}
          disabled={isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Export to PDF'}
        </button>
      </div>
    </div>
  );
};

export default ReportGenerator;
