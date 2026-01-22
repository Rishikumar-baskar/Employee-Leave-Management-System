# Employee Leave Management System

A production-ready full-stack Employee Leave Management System built with MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features

### Employee Features
- ✅ Login/Logout with JWT authentication
- ✅ Apply for leave (Casual, Sick, Earned)
- ✅ View leave balance
- ✅ Track leave status (Pending/Approved/Rejected)
- ✅ Calendar view of applied leaves
- ✅ Dashboard with statistics and charts

### Manager Features
- ✅ View team leave requests
- ✅ Approve/Reject leave requests with comments
- ✅ View team leave calendar
- ✅ Dashboard with team statistics

### HR/Admin Features
- ✅ Create, update, and manage employees
- ✅ Assign managers to employees
- ✅ Configure leave policies
- ✅ Modify leave balances
- ✅ Generate reports (Excel & PDF)
- ✅ View company-wide leave calendar
- ✅ Comprehensive dashboard with analytics

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Recharts** - Data visualization
- **Plain CSS** - Styling (no frameworks)
- **jsPDF** - PDF generation
- **xlsx** - Excel export

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication (access + refresh tokens)
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **pdf-lib** - PDF generation
- **xlsx** - Excel generation

## 📁 Project Structure

```
Employee-Leave-Management-System/
├── backend/
│   ├── controllers/       # Request handlers
│   ├── middleware/        # Auth, error handling
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── scripts/           # Seed data script
│   ├── utils/             # Utility functions
│   ├── server.js          # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── store/          # Redux store and slices
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd "C:\Employees Leave management project\Employee-Leave-Management-System"
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure Environment Variables**

   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/leave_management
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_change_in_production
   JWT_EXPIRE=7d
   JWT_REFRESH_EXPIRE=30d
   NODE_ENV=development
   ```

   **Important:** Change the JWT secrets in production!

5. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # On Windows (if installed as service, it should start automatically)
   # Or use MongoDB Compass
   
   # On Linux/Mac
   sudo systemctl start mongod
   # or
   mongod
   ```

6. **Seed the Database** (Optional but recommended)
   ```bash
   cd backend
   npm run seed
   ```

   This will create sample data including:
   - Admin user
   - HR user
   - Managers
   - Employees
   - Sample leave requests

7. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   
   The server will run on `http://localhost:5000`

8. **Start the Frontend Development Server**
   
   Open a new terminal:
   ```bash
   cd frontend
   npm run dev
   ```
   
   The frontend will run on `http://localhost:3000`

## 🔐 Default Login Credentials

After running the seed script, you can use these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | admin123 |
| HR | hr@company.com | hr123 |
| Manager 1 | manager1@company.com | manager123 |
| Manager 2 | manager2@company.com | manager123 |
| Employee 1 | employee1@company.com | employee123 |
| Employee 2 | employee2@company.com | employee123 |
| Employee 3 | employee3@company.com | employee123 |
| ... | ... | ... |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register (HR/Admin only)
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Leaves
- `POST /api/leaves/apply` - Apply for leave
- `GET /api/leaves/my-leaves` - Get my leaves
- `GET /api/leaves/my-leaves/:id` - Get leave by ID
- `PUT /api/leaves/my-leaves/:id` - Update leave (pending only)
- `DELETE /api/leaves/my-leaves/:id` - Delete leave (pending only)
- `GET /api/leaves/team` - Get team leaves (Manager/HR/Admin)
- `PUT /api/leaves/:id/approve` - Approve leave
- `PUT /api/leaves/:id/reject` - Reject leave
- `GET /api/leaves/calendar` - Get leave calendar

### Employees (HR/Admin only)
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create employee
- `GET /api/employees/:id` - Get employee by ID
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee
- `PUT /api/employees/:id/assign-manager` - Assign manager
- `GET /api/employees/:id/leave-balance` - Get leave balance
- `PUT /api/employees/:id/leave-balance` - Update leave balance

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Reports (HR/Admin only)
- `GET /api/reports/excel` - Generate Excel report
- `GET /api/reports/pdf` - Generate PDF report

## 🎨 Features in Detail

### Leave Approval Workflow
1. Employee submits leave request → Status: **Pending**
2. Manager/HR reviews and approves/rejects → Status: **Approved/Rejected**
3. Leave balance updates automatically upon approval
4. Status reflected in dashboard & calendar

### Dashboard Analytics
- Total employees/leaves statistics
- Leave type distribution (Pie Chart)
- Approved vs Rejected comparison (Bar Chart)
- Recent leave requests

### Calendar View
- Monthly calendar with color-coded leave statuses
- Individual calendar for employees
- Team calendar for managers
- Company-wide calendar for HR/Admin

### Reports
- Export leave reports as Excel (.xlsx)
- Export leave reports as PDF
- Filter by:
  - Date range
  - Employee
  - Leave type
  - Status

## 🗄️ Database Models

### User
- Employee information
- Authentication data
- Role and department
- Manager assignment

### LeaveRequest
- Leave application details
- Status tracking
- Approval information

### LeaveBalance
- Annual leave balances per employee
- Separate tracking for Casual, Sick, and Earned leaves

### Department
- Department information

## 🔒 Security Features

- JWT-based authentication with refresh tokens
- Password hashing using bcrypt
- Role-based authorization middleware
- Protected routes based on user roles
- Input validation using express-validator
- Secure token storage

## 🧪 Development

### Backend Scripts
```bash
npm start      # Start production server
npm run dev    # Start development server with nodemon
npm run seed   # Seed database with sample data
```

### Frontend Scripts
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

## 📝 Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `JWT_EXPIRE` - Access token expiration (default: 7d)
- `JWT_REFRESH_EXPIRE` - Refresh token expiration (default: 30d)
- `NODE_ENV` - Environment (development/production)

## 🚀 Production Deployment

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set Production Environment Variables**
   - Update `.env` with production values
   - Use strong JWT secrets
   - Set `NODE_ENV=production`

3. **Start Backend**
   ```bash
   cd backend
   npm start
   ```

4. **Serve Frontend**
   - Use a web server (nginx, Apache) to serve the `frontend/dist` folder
   - Or configure Express to serve static files

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify MongoDB port (default: 27017)

### JWT Token Issues
- Clear browser localStorage
- Check token expiration settings
- Verify JWT secrets in `.env`

### CORS Issues
- Backend CORS is configured for `localhost:3000`
- Update CORS settings for production domain

## 📄 License

This project is open source and available for use.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using MERN Stack**
