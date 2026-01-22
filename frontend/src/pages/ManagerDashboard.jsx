import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getDashboardStats } from '../store/slices/dashboardSlice';
import { getTeamLeaves, approveLeave, rejectLeave, getLeaveCalendar } from '../store/slices/leaveSlice';
import LeaveList from '../components/LeaveList';
import StatsCards from '../components/StatsCards';
import LeaveCalendar from '../components/LeaveCalendar';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Dashboard.css';

const ManagerDashboard = () => {
  const dispatch = useDispatch();
  const { stats, isLoading } = useSelector((state) => state.dashboard);
  const { teamLeaves, calendar } = useSelector((state) => state.leaves);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [comment, setComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    dispatch(getDashboardStats());
    dispatch(getTeamLeaves({ page: 1, limit: 10 }));
    dispatch(getLeaveCalendar());
  }, [dispatch]);

  const handleApprove = async () => {
    if (!selectedLeave) return;
    const result = await dispatch(approveLeave({ id: selectedLeave._id, managerComment: comment }));
    if (!result.error) {
      setSelectedLeave(null);
      setActionType(null);
      setComment('');
      dispatch(getDashboardStats());
      dispatch(getTeamLeaves({ page: 1, limit: 10 }));
      dispatch(getLeaveCalendar());
    }
  };

  const handleReject = async () => {
    if (!selectedLeave || !rejectionReason) {
      alert('Please provide a rejection reason');
      return;
    }
    const result = await dispatch(rejectLeave({ id: selectedLeave._id, rejectionReason, managerComment: comment }));
    if (!result.error) {
      setSelectedLeave(null);
      setActionType(null);
      setComment('');
      setRejectionReason('');
      dispatch(getDashboardStats());
      dispatch(getTeamLeaves({ page: 1, limit: 10 }));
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
        { name: 'Approved', value: stats.approvedTeamLeaves },
        { name: 'Rejected', value: stats.rejectedTeamLeaves },
        { name: 'Pending', value: stats.pendingTeamLeaves },
      ]
    : [];

  const COLORS = ['#667eea', '#764ba2', '#f093fb'];

  if (isLoading) {
    return <div className="spinner"></div>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Manager Dashboard</h2>
      </div>

      <StatsCards
        stats={[
          { label: 'Team Members', value: stats?.totalTeamMembers || 0 },
          { label: 'Leaves This Month', value: stats?.teamLeavesThisMonth || 0 },
          { label: 'Pending Approvals', value: stats?.pendingTeamLeaves || 0 },
          { label: 'Approved', value: stats?.approvedTeamLeaves || 0 },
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

      <div className="grid grid-2">
        <div className="card">
          <h3 className="card-title">Team Leave Calendar</h3>
          <LeaveCalendar leaves={calendar} />
        </div>

        <div className="card">
          <h3 className="card-title">Pending Leave Requests</h3>
          <LeaveList
            leaves={stats?.pendingLeaves || []}
            showEmployee={true}
            onApprove={(leave) => {
              setSelectedLeave(leave);
              setActionType('approve');
            }}
            onReject={(leave) => {
              setSelectedLeave(leave);
              setActionType('reject');
            }}
          />
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">All Team Leaves</h3>
        <LeaveList leaves={teamLeaves} showEmployee={true} />
      </div>

      {actionType && selectedLeave && (
        <div className="modal-overlay" onClick={() => setActionType(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{actionType === 'approve' ? 'Approve Leave Request' : 'Reject Leave Request'}</h3>
            <div className="form-group">
              <label className="form-label">Employee</label>
              <input
                type="text"
                className="form-input"
                value={`${selectedLeave.employee?.firstName} ${selectedLeave.employee?.lastName}`}
                disabled
              />
            </div>
            <div className="form-group">
              <label className="form-label">Leave Type</label>
              <input type="text" className="form-input" value={selectedLeave.leaveType.toUpperCase()} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Date Range</label>
              <input
                type="text"
                className="form-input"
                value={`${new Date(selectedLeave.startDate).toLocaleDateString()} - ${new Date(selectedLeave.endDate).toLocaleDateString()}`}
                disabled
              />
            </div>
            {actionType === 'reject' && (
              <div className="form-group">
                <label className="form-label">Rejection Reason *</label>
                <textarea
                  className="form-textarea"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter rejection reason"
                  required
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Manager Comment (Optional)</label>
              <textarea
                className="form-textarea"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Enter your comment"
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setActionType(null)}>
                Cancel
              </button>
              {actionType === 'approve' ? (
                <button className="btn btn-success" onClick={handleApprove}>
                  Approve
                </button>
              ) : (
                <button className="btn btn-danger" onClick={handleReject}>
                  Reject
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
