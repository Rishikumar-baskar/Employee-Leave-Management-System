import './LeaveBalanceCard.css';

const LeaveBalanceCard = ({ balance }) => {
  if (!balance) {
    return <p>Loading balance...</p>;
  }

  return (
    <div className="leave-balance">
      <div className="balance-item">
        <div className="balance-label">Casual Leave</div>
        <div className="balance-value">{balance.casual || 0} days</div>
      </div>
      <div className="balance-item">
        <div className="balance-label">Sick Leave</div>
        <div className="balance-value">{balance.sick || 0} days</div>
      </div>
      <div className="balance-item">
        <div className="balance-label">Earned Leave</div>
        <div className="balance-value">{balance.earned || 0} days</div>
      </div>
      <div className="balance-total">
        <div className="balance-label">Total Available</div>
        <div className="balance-value">
          {(balance.casual || 0) + (balance.sick || 0) + (balance.earned || 0)} days
        </div>
      </div>
    </div>
  );
};

export default LeaveBalanceCard;
