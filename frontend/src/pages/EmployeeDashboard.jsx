import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../store/slices/dashboardSlice';
import { getMyLeaves, applyLeave, getLeaveCalendar } from '../store/slices/leaveSlice';
import LeaveApplicationForm from '../components/LeaveApplicationForm';
import LeaveCalendar from '../components/LeaveCalendar';
import LeaveBalanceCard from '../components/LeaveBalanceCard';
import LeaveList from '../components/LeaveList';
import StatsCards from '../components/StatsCards';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const EmployeeDashboard = () => {
  const dispatch = useDispatch();
  const { stats, isLoading } = useSelector((state) => state.dashboard);
  const { leaves } = useSelector((state) => state.leaves);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    dispatch(getDashboardStats());
    dispatch(getMyLeaves({ page: 1, limit: 10 }));
    dispatch(getLeaveCalendar());
  }, [dispatch]);

  const handleApplyLeave = async (leaveData) => {
    const result = await dispatch(applyLeave(leaveData));
    if (!result.error) {
      setShowForm(false);
      dispatch(getDashboardStats());
      dispatch(getMyLeaves({ page: 1, limit: 10 }));
      dispatch(getLeaveCalendar());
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
        <h2>Employee Dashboard</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Apply for Leave'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <LeaveApplicationForm onSubmit={handleApplyLeave} onCancel={() => setShowForm(false)} />
        </div>
      )}

      <StatsCards
        stats={[
          { label: 'Total Leaves', value: stats?.myLeaves || 0 },
          { label: 'Pending', value: stats?.pendingLeaves || 0 },
          { label: 'Approved', value: stats?.approvedLeaves || 0 },
          { label: 'Rejected', value: stats?.rejectedLeaves || 0 },
        ]}
      />

      <div className="grid grid-2">
        <div className="card">
          <h3 className="card-title">Leave Balance</h3>
          <LeaveBalanceCard balance={stats?.leaveBalance} />
        </div>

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
      </div>

      <div className="grid grid-2">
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

        <div className="card">
          <h3 className="card-title">Leave Calendar</h3>
          <LeaveCalendar leaves={leaves} />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">My Leave Requests</h3>
        <LeaveList leaves={stats?.recentLeaves || []} showEmployee={false} />
      </div>
    </div>
  );
};

export default EmployeeDashboard;
