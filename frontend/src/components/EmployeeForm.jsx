import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import './EmployeeForm.css';

const EmployeeForm = ({ employee, onSubmit, onCancel }) => {
  const { user } = useSelector((state) => state.auth);
  const [departments, setDepartments] = useState([]);
  const [managers, setManagers] = useState([]);
  const [formData, setFormData] = useState({
    employeeId: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'employee',
    department: '',
    manager: '',
    position: '',
    phone: '',
  });

  useEffect(() => {
    if (employee) {
      setFormData({
        employeeId: employee.employeeId || '',
        email: employee.email || '',
        password: '',
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        role: employee.role || 'employee',
        department: employee.department?._id || employee.department || '',
        manager: employee.manager?._id || employee.manager || '',
        position: employee.position || '',
        phone: employee.phone || '',
      });
    }

    // Fetch departments and managers (only if HR/Admin)
    if (user && (user.role === 'hr' || user.role === 'admin')) {
      const fetchData = async () => {
        try {
          const [deptRes, empRes] = await Promise.all([
            axios.get('/api/departments'),
            axios.get('/api/employees?role=manager&limit=100'),
          ]);
          setDepartments(deptRes.data.data.departments || []);
          setManagers(empRes.data.data.employees || []);
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      };

      fetchData();
    }
  }, [employee, user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = { ...formData };
    if (employee && !submitData.password) {
      delete submitData.password;
    }
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="employee-form">
      <h3 className="form-title">{employee ? 'Edit Employee' : 'Add New Employee'}</h3>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Employee ID *</label>
          <input
            type="text"
            name="employeeId"
            className="form-input"
            value={formData.employeeId}
            onChange={handleChange}
            required
            disabled={!!employee}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email *</label>
          <input
            type="email"
            name="email"
            className="form-input"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input
            type="text"
            name="firstName"
            className="form-input"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input
            type="text"
            name="lastName"
            className="form-input"
            value={formData.lastName}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      {!employee && (
        <div className="form-group">
          <label className="form-label">Password *</label>
          <input
            type="password"
            name="password"
            className="form-input"
            value={formData.password}
            onChange={handleChange}
            required={!employee}
            minLength={6}
          />
        </div>
      )}

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Role *</label>
          <select name="role" className="form-select" value={formData.role} onChange={handleChange} required>
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
            <option value="hr">HR</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Position</label>
          <input
            type="text"
            name="position"
            className="form-input"
            value={formData.position}
            onChange={handleChange}
            placeholder="e.g., Software Developer"
          />
        </div>
      </div>

      <div className="grid grid-2">
        <div className="form-group">
          <label className="form-label">Department</label>
          <select name="department" className="form-select" value={formData.department} onChange={handleChange}>
            <option value="">Select Department</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Manager</label>
          <select name="manager" className="form-select" value={formData.manager} onChange={handleChange}>
            <option value="">Select Manager</option>
            {managers.map((mgr) => (
              <option key={mgr._id} value={mgr._id}>
                {mgr.firstName} {mgr.lastName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Phone</label>
        <input
          type="tel"
          name="phone"
          className="form-input"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+1234567890"
        />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {employee ? 'Update Employee' : 'Create Employee'}
        </button>
      </div>
    </form>
  );
};

export default EmployeeForm;
