import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../store/slices/dashboardSlice';
import { getAllEmployees, createEmployee, updateEmployee, deleteEmployee } from '../store/slices/employeeSlice';
import { getLeaveCalendar } from '../store/slices/leaveSlice';
import EmployeeList from '../components/EmployeeList';
import EmployeeForm from '../components/EmployeeForm';
import LeaveCalendar from '../components/LeaveCalendar';
import StatsCards from '../components/StatsCards';
import ReportGenerator from '../components/ReportGenerator';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const HRDashboard = () => {
  const dispatch = useDispatch();
  const { stats, isLoading } = useSelector((state) => state.dashboard);
  const { employees } = useSelector((state) => state.employees);
  const { calendar } = useSelector((state) => state.leaves);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    dispatch(getDashboardStats());
    dispatch(getAllEmployees({ page: 1, limit: 20 }));
    dispatch(getLeaveCalendar());
  }, [dispatch]);

  const handleCreateEmployee = async (employeeData) => {
    const result = await dispatch(createEmployee(employeeData));
    if (!result.error) {
      setShowEmployeeForm(false);
      dispatch(getAllEmployees({ page: 1, limit: 20 }));
      dispatch(getDashboardStats());
    }
  };

  const handleUpdateEmployee = async (id, employeeData) => {
    const result = await dispatch(updateEmployee({ id, employeeData }));
    if (!result.error) {
      setEditingEmployee(null);
      dispatch(getAllEmployees({ page: 1, limit: 20 }));
      dispatch(getDashboardStats());
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this employee?')) {
      await dispatch(deleteEmployee(id));
      dispatch(getAllEmployees({ page: 1, limit: 20 }));
      dispatch(getDashboardStats());
    }
  };

  const chartData = stats?.leaveTypeDistribution
    ? [
        { name: 'Casual', value: stats.leaveTypeDistribution.casual },
        { name: 'Sick', value: stats.leaveTypeDistribution.sick },
        { name: 'Earned', value: stats.leaveTypeDistribution.earned },
      ]
    : [];

  const statusData = stats
    ? [
        { name: 'Approved', value: stats.approvedLeaves },
        { name: 'Rejected', value: stats.rejectedLeaves },
        { name: 'Pending', value: stats.pendingLeaves },
      ]
    : [];

  const COLORS = ['#667eea', '#764ba2', '#f093fb'];

  if (isLoading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>HR / Admin Dashboard</h2>
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
            onClick={() => setActiveTab('employees')}
          >
            Employees
          </button>
          <button
            className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
            onClick={() => setActiveTab('calendar')}
          >
            Calendar
          </button>
          <button
            className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            Reports
          </button>
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <>
          <StatsCards
            stats={[
              { label: 'Total Employees', value: stats?.totalEmployees || 0 },
              { label: 'Leaves This Month', value: stats?.leavesThisMonth || 0 },
              { label: 'Approved', value: stats?.approvedLeaves || 0 },
              { label: 'Pending', value: stats?.pendingLeaves || 0 },
            ]}
          />

          <div className="grid grid-2">
            <div className="card">
              <h3 className="card-title">Leave Type Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="card-title">Leave Status</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">Recent Leave Requests</h3>
            {/* Add recent leaves list here */}
          </div>
        </>
      )}

      {activeTab === 'employees' && (
        <div>
          <div className="card">
            <div className="flex-between mb-2">
              <h3 className="card-title">Employee Management</h3>
              <button className="btn btn-primary" onClick={() => setShowEmployeeForm(true)}>
                Add Employee
              </button>
            </div>
            <EmployeeList
              employees={employees}
              onEdit={(employee) => {
                setEditingEmployee(employee);
                setShowEmployeeForm(true);
              }}
              onDelete={handleDeleteEmployee}
            />
          </div>

          {showEmployeeForm && (
            <div className="card">
              <EmployeeForm
                employee={editingEmployee}
                onSubmit={editingEmployee ? (data) => handleUpdateEmployee(editingEmployee._id, data) : handleCreateEmployee}
                onCancel={() => {
                  setShowEmployeeForm(false);
                  setEditingEmployee(null);
                }}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="card">
          <h3 className="card-title">Company Leave Calendar</h3>
          <LeaveCalendar leaves={calendar} />
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="card">
          <h3 className="card-title">Generate Reports</h3>
          <ReportGenerator />
        </div>
      )}
    </div>
  );
};

export default HRDashboard;
