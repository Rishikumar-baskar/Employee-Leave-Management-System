import './LeaveList.css';

const LeaveList = ({ leaves, showEmployee = false, onApprove, onReject }) => {
  if (!leaves || leaves.length === 0) {
    return <p className="no-data">No leave requests found</p>;
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
    };
    return badges[status] || '';
  };

  return (
    <div className="leave-list">
      <table className="table">
        <thead>
          <tr>
            {showEmployee && <th>Employee</th>}
            <th>Type</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Days</th>
            <th>Status</th>
            <th>Reason</th>
            {onApprove && onReject && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => (
            <tr key={leave._id}>
              {showEmployee && (
                <td>
                  {leave.employee?.firstName} {leave.employee?.lastName}
                  <br />
                  <small>{leave.employee?.employeeId}</small>
                </td>
              )}
              <td>{leave.leaveType.toUpperCase()}</td>
              <td>{new Date(leave.startDate).toLocaleDateString()}</td>
              <td>{new Date(leave.endDate).toLocaleDateString()}</td>
              <td>{leave.totalDays}</td>
              <td>
                <span className={`badge ${getStatusBadge(leave.status)}`}>
                  {leave.status.toUpperCase()}
                </span>
              </td>
              <td>{leave.reason}</td>
              {onApprove && onReject && leave.status === 'pending' && (
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-success btn-sm" onClick={() => onApprove(leave)}>
                      Approve
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onReject(leave)}>
                      Reject
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveList;
