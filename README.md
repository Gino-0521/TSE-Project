# Attendance System - Flask Web Application

A comprehensive web-based attendance management system built with Flask and SQLite. This application allows employees to check in/out, managers to track attendance, and admins to manage user accounts and generate reports.

**Repository:** [https://github.com/Gino-0521/TSE-Project](https://github.com/Gino-0521/TSE-Project)

## Table of Contents

- [Prerequisites](#prerequisites)
- [Project Structure](#project-structure)
- [Installation & Environment Setup](#installation--environment-setup)
- [Starting the Application](#starting-the-application)
- [User Management](#user-management)
- [Features](#features)
- [Database](#database)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before running this application, ensure you have the following installed:

- **Python 3.7+** – [Download Python](https://www.python.org/downloads/)
- **pip** – Python package manager (usually comes with Python)
- **Virtual Environment** (recommended) – for isolating project dependencies

### Check Installation

```bash
python --version
pip --version
```

---

## Project Structure

```
TSE Project/
├── attendance-system-flask/     # Main Flask application
│   ├── app.py                   # Main Flask app & API endpoints
│   ├── add_user.py              # User account creation script
│   ├── update_user.py           # User update utility
│   └── instance/                # Flask instance folder (database, config)
│
├── firstPage/                   # Frontend files
│   ├── firstPage.html           # Main login page
│   ├── script.js                # Login page JavaScript
│   ├── styles.css               # Login page styles
│   ├── admin/                   # Admin dashboard
│   │   ├── admin-dashboard.html
│   │   ├── admin-login.html
│   │   ├── admin-script.js
│   │   ├── admin-styles.css
│   │   └── admin-dashboard-script.js
│   └── history/                 # Attendance history view
│       ├── history.html
│       ├── history-script.js
│       └── history-styles.css
│
├── instance/                    # Instance data (database, uploads)
├── tools/                       # Utility tools
└── .venv/                       # Virtual environment (created after setup)
```

---

## Installation & Environment Setup

### Step 1: Clone the Repository

  git clone https://github.com/Gino-0521/TSE-Project

### Step 2: Create a Virtual Environment

Creating a virtual environment isolates project dependencies:

```bash
# Create virtual environment
python -m venv .venv

# Activate virtual environment
# On macOS/Linux:
source .venv/bin/activate

# On Windows (Command Prompt):
.venv\Scripts\activate

# On Windows (PowerShell):
.venv\Scripts\Activate.ps1
```

**Note:** You should see `(.venv)` appear in your terminal prompt when activated.

### Step 3: Install Dependencies

Install required Python packages:

```bash
pip install flask flask-sqlalchemy openpyxl werkzeug
```

Or if a `requirements.txt` file is available:

```bash
pip install -r requirements.txt
```

**Required packages:**
- `flask` – Web framework
- `flask-sqlalchemy` – SQLAlchemy ORM for Flask
- `openpyxl` – Excel file generation for reports
- `werkzeug` – Security utilities for password hashing

### Step 4: Initialize the Database

The database will be automatically created when you first run the application. If you need to reset it:

```bash
cd attendance-system-flask
python -c "from app import app, db; app.app_context().push(); db.create_all(); print('Database initialized!')"
```

---

## Starting the Application

### Step 1: Activate Virtual Environment (if not already active)

```bash
source .venv/bin/activate  # macOS/Linux
```

### Step 2: Navigate to Flask App Directory

```bash
cd attendance-system-flask
```

### Step 3: Run the Flask Development Server

```bash
python app.py
```

**Expected output:**
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

### Step 4: Access the Application

Open your web browser and navigate to:

```
http://localhost:5000
```

You should see the login page.

---

## User Management

### Adding New Users

Before users can log in, you need to create their accounts using the `add_user.py` script.

#### Method 1: Edit & Run the Script

1. Open `add_user.py` in your editor
2. Modify the user creation calls at the bottom with your desired user details:

```python
add_new_account(
    emp_id="EMP001",           # Employee ID (unique)
    name="John Doe",           # Employee name
    password="password123",    # Password
    role="staff"               # Role: 'admin' or 'staff'
)
```

3. Run the script:

```bash
python add_user.py
```

4. You should see success messages:
```
✅ Success: Added staff account: EMP001 (John Doe)
```

#### Method 2: Interactive Python Shell (Alternative)

```bash
python
from app import app, db, User
from werkzeug.security import generate_password_hash

with app.app_context():
    new_user = User(
        employee_id="EMP002",
        name="Jane Smith",
        password=generate_password_hash("password456"),
        role="admin"
    )
    db.session.add(new_user)
    db.session.commit()
    print("User added successfully!")
```

### Updating Existing Users

Use `update_user.py` to modify user information:

```bash
python update_user.py
```

---

## Features

### 👤 Employee Features
- **Check In/Out** – Record daily attendance
- **View History** – See past attendance records
- **View Status** – Check current day status

### 🔐 Admin Features
- **Admin Dashboard** – Manage users and attendance records
- **User Management** – Add, update, or manage employee accounts
- **Attendance Reports** – Generate and export Excel reports
- **Attendance Modification** – Update attendance records as needed
- **Department Management** – Track attendance by department

### 🔒 Security
- Password hashing with werkzeug
- Role-based access control (admin/staff)
- Secure login system

---

## Database

### Database Location
- **Default:** `instance/attendance.db`
- **Type:** SQLite3

### Database Models

#### User Table
```
- id (Primary Key)
- employee_id (Unique)
- name
- password (hashed)
- role (admin/staff)
- department
```

#### AttendanceRecord Table
```
- id (Primary Key)
- employee_id
- date
- check_in_time
- check_out_time
- status
- updated_by
```

### Resetting the Database

To clear all data and start fresh:

```bash
# Option 1: Delete the database file
rm instance/attendance.db

# Option 2: Use Python
python -c "from app import app, db; app.app_context().push(); db.drop_all(); db.create_all(); print('Database reset!')"
```

---

## Troubleshooting

### Issue: `ModuleNotFoundError: No module named 'flask'`
**Solution:** Ensure virtual environment is activated and dependencies are installed:
```bash
source .venv/bin/activate
pip install flask flask-sqlalchemy openpyxl werkzeug
```

### Issue: `Address already in use` on port 5000
**Solution:** Change the port in `app.py` or kill the existing process:
```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or specify a different port:
python -c "from app import app; app.run(port=5001)"
```

### Issue: Database file not found
**Solution:** The database will be automatically created on first run. If needed, manually initialize:
```bash
python -c "from app import app, db; app.app_context().push(); db.create_all()"
```

### Issue: Login fails with correct credentials
**Solution:** Verify user exists in database:
```bash
python -c "from app import app, User; app.app_context().push(); print([u.employee_id for u in User.query.all()])"
```

### Issue: Port 5000 blocked or permission denied
**Solution:** Try running on a different port:
```bash
# Edit the last line of app.py or run:
python -c "from app import app; app.run(host='localhost', port=8080, debug=True)"
```

---

## Development & Debugging

### Enable/Disable Debug Mode
Debug mode is enabled by default. To disable:
```bash
python -c "from app import app; app.run(debug=False)"
```

### View All Users in Database
```bash
python -c "from app import app, User; app.app_context().push(); 
for user in User.query.all(): 
    print(f'{user.employee_id} - {user.name} ({user.role})')"
```

### View All Attendance Records
```bash
python -c "from app import app, AttendanceRecord; app.app_context().push(); 
for record in AttendanceRecord.query.all(): 
    print(f'{record.employee_id} - {record.date} - {record.status}')"
```

---

## Quick Start Checklist

- [ ] Python 3.7+ installed
- [ ] Virtual environment created and activated
- [ ] Dependencies installed (`pip install flask flask-sqlalchemy openpyxl werkzeug`)
- [ ] Database initialized (auto-creates on first run)
- [ ] Admin/staff user accounts created via `add_user.py`
- [ ] Flask app running on `http://localhost:5000`
- [ ] Successfully logged in with admin credentials

---

## Support & Next Steps

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Verify all steps in [Installation & Environment Setup](#installation--environment-setup)
3. Check that the virtual environment is properly activated
4. Review Flask console output for error messages

---

**Happy attendance tracking! 🎯**
