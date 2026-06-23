===============================================================================================
			ATTENDANCE SYSTEM - TSE PROJECT
===============================================================================================



					📌 SYSTEM OVERVIEW
-----------------------------------------------------------------------------------------------
A web-based Attendance Management System built with Flask, SQLite, HTML, CSS, and JavaScript. 
Manages employee check-in/out, attendance tracking, and generates attendance reports.




					📁 PROJECT STRUCTURE
-----------------------------------------------------------------------------------------------
TSE Project/
├── attendance-system-flask/     # Main Flask application
│   ├── app.py                   # Main Flask app (run this)
│   ├── add_user.py              # User account creation script
│   ├── update_user.py           # User update utility
│   └── instance/                # Flask instance folder (database)
│
├── firstPage/                   # Frontend files
│   ├── firstPage.html           # Main login page
│   ├── script.js                # Login page JavaScript
│   ├── styles.css               # Login page styles
│   ├── admin/                   # Admin dashboard
│   │   ├── admin-dashboard.html
│   │   ├── admin-login.html
│   │   ├── admin-script.js
│   │   └── admin-styles.css
│   └── history/                 # Attendance history view
│       ├── history.html
│       ├── history-script.js
│       └── history-styles.css
│
├── instance/                    # Database files
├── tools/                       # Utility tools
└── .venv/                       # Virtual environment (auto-created)




					🚀 INSTALLATION
-----------------------------------------------------------------------------------------------
1. Clone repository:
   git clone https://github.com/Gino-0521/TSE-Project

2. Create virtual environment:
   python -m venv .venv

3. Activate virtual environment:
   macOS/Linux:
   source .venv/bin/activate
   
   Windows (Command Prompt):
   .venv\Scripts\activate
   
   Windows (PowerShell):
   .venv\Scripts\Activate.ps1

4. Install dependencies:
   pip install flask flask-sqlalchemy openpyxl werkzeug

5. Run the application:
   cd attendance-system-flask
   python app.py

6. Open browser:
   http://127.0.0.1:5000




					✨ FEATURES
-----------------------------------------------------------------------------------------------
EMPLOYEE:
  ✅ Check In/Out
  ✅ View attendance history
  ✅ View daily status

ADMIN:
  ✅ Admin dashboard
  ✅ User management (add/update/delete)
  ✅ Attendance reports (generate & export)
  ✅ Modify attendance records
  ✅ Department management
  ✅ Role-based access control
  ✅ Password hashing & security




					📊 DATABASE
-----------------------------------------------------------------------------------------------
Location: instance/attendance.db
Type: SQLite3

Tables:
  • User - Employee accounts
  • AttendanceRecord - Daily check-in/out records




					🔧 TROUBLESHOOTING
-----------------------------------------------------------------------------------------------
ERROR: Module not found
  → Activate venv and run: pip install flask flask-sqlalchemy openpyxl werkzeug

ERROR: Port 5000 already in use
  → Kill process or change port in app.py

ERROR: Database issues
  → Delete instance/attendance.db and restart (auto-recreates on first run)

ERROR: Login fails
  → Create user account using: python add_user.py

ERROR: Virtual environment activation fails (Windows)
  → Try: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
