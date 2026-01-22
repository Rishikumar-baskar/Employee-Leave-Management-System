import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import './LeaveCalendar.css';

const LeaveCalendar = ({ leaves = [] }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getLeaveForDate = (date) => {
    return leaves.filter((leave) => {
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);
      return date >= start && date <= end;
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      approved: '#28a745',
      rejected: '#dc3545',
    };
    return colors[status] || '#6c757d';
  };

  const prevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const nextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  return (
    <div className="leave-calendar">
      <div className="calendar-header">
        <button className="calendar-nav-btn" onClick={prevMonth}>
          ←
        </button>
        <h4 className="calendar-month">{format(currentDate, 'MMMM yyyy')}</h4>
        <button className="calendar-nav-btn" onClick={nextMonth}>
          →
        </button>
      </div>

      <div className="calendar-grid">
        <div className="calendar-day-header">Sun</div>
        <div className="calendar-day-header">Mon</div>
        <div className="calendar-day-header">Tue</div>
        <div className="calendar-day-header">Wed</div>
        <div className="calendar-day-header">Thu</div>
        <div className="calendar-day-header">Fri</div>
        <div className="calendar-day-header">Sat</div>

        {daysInMonth.map((day, index) => {
          const dayLeaves = getLeaveForDate(day);
          const isToday = isSameDay(day, new Date());

          return (
            <div
              key={index}
              className={`calendar-day ${!isSameMonth(day, currentDate) ? 'other-month' : ''} ${isToday ? 'today' : ''}`}
            >
              <div className="day-number">{format(day, 'd')}</div>
              <div className="day-leaves">
                {dayLeaves.map((leave, idx) => (
                  <div
                    key={idx}
                    className="leave-indicator"
                    style={{ backgroundColor: getStatusColor(leave.status) }}
                    title={`${leave.leaveType} - ${leave.status}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="calendar-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#ffc107' }}></span>
          <span>Pending</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#28a745' }}></span>
          <span>Approved</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#dc3545' }}></span>
          <span>Rejected</span>
        </div>
      </div>
    </div>
  );
};

export default LeaveCalendar;
