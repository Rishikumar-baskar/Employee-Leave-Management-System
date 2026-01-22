import './EmployeeList.css';

const EmployeeList = ({ employees, onEdit, onDelete }) => {
  if (!employees || employees.length === 0) {
    return <p className="no-data">No employees found</p>;
  }

  return (
    <div className="employee-list">
      <table className="table">
        <thead>
          <tr>
            <th>Employee ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Department</th>
            <th>Position</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee._id}>
              <td>{employee.employeeId}</td>
              <td>
                {employee.firstName} {employee.lastName}
              </td>
              <td>{employee.email}</td>
              <td>
                <span className="badge badge-role">{employee.role.toUpperCase()}</span>
              </td>
              <td>{employee.department?.name || 'N/A'}</td>
              <td>{employee.position || 'N/A'}</td>
              <td>
                <div className="action-buttons">
                  <button className="btn btn-secondary btn-sm" onClick={() => onEdit(employee)}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(employee._id)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeList;
