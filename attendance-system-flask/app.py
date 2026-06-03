import os
from flask import Flask, render_template, request, jsonify, send_from_directory, send_file
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from werkzeug.security import generate_password_hash, check_password_hash

# Setup directories
current_dir = os.path.dirname(os.path.abspath(__file__))
frontend_dir = os.path.join(current_dir, '..', 'firstPage')

app = Flask(__name__, template_folder=frontend_dir)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///attendance.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ==========================================
# 1. Database Models
# ==========================================
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    password = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(20), default='staff')     # 'admin' or 'staff'
    department = db.Column(db.String(50), nullable=True)

class AttendanceRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.String(50), nullable=False)
    date = db.Column(db.String(20), nullable=False)
    check_in_time = db.Column(db.String(20), nullable=True)
    check_out_time = db.Column(db.String(20), nullable=True)
    status = db.Column(db.String(50), nullable=False)
    updated_by = db.Column(db.String(50), nullable=True)

# ==========================================
# 2. Authentication API (Login)
# ==========================================
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    emp_id = data.get('employee_id')
    pwd = data.get('password')

    user = User.query.filter_by(employee_id=emp_id, role='staff').first()
    if user and check_password_hash(user.password, pwd):
        return jsonify({
            "status": "success",
            "role": user.role,
            "name": user.name,
            "employee_id": user.employee_id
        })
    # Check if it's an admin account trying to log in through the wrong portal
    existing_admin = User.query.filter_by(employee_id=emp_id, role='admin').first()
    if existing_admin and check_password_hash(existing_admin.password, pwd):
        return jsonify({
            "status": "error", 
            "message": "This is an admin account, please log in to the 【Admin Portal】"
        }), 403
    return jsonify({"status": "error", "message": "Invalid ID or Password"}), 401

# ==========================================
# 2.5. Change Password API
# ==========================================
@app.route('/api/change-password', methods=['POST'])
def change_password():
    data = request.get_json()
    emp_id = data.get('employee_id')
    current_pwd = data.get('current_password')
    new_pwd = data.get('new_password')
    confirm_pwd = data.get('confirm_password')

    # Validate inputs
    if not emp_id or not current_pwd or not new_pwd or not confirm_pwd:
        return jsonify({"status": "error", "message": "All fields are required"}), 400

    if new_pwd != confirm_pwd:
        return jsonify({"status": "error", "message": "New passwords do not match"}), 400

    if len(new_pwd) < 4:
        return jsonify({"status": "error", "message": "Password must be at least 4 characters long"}), 400

    # Find user (both staff and admin)
    user = User.query.filter_by(employee_id=emp_id).first()
    
    if not user:
        return jsonify({"status": "error", "message": "User not found"}), 404

    # Verify current password
    if not check_password_hash(user.password, current_pwd):
        return jsonify({"status": "error", "message": "Current password is incorrect"}), 401

    # Prevent using same password as new password
    if check_password_hash(user.password, new_pwd):
        return jsonify({"status": "error", "message": "New password cannot be the same as current password"}), 400

    # Update password
    user.password = generate_password_hash(new_pwd)
    db.session.commit()

    return jsonify({"status": "success", "message": "Password changed successfully"})

# ==========================================
# 3. Attendance API (Check In / Check Out)
# ==========================================
@app.route('/api/attendance', methods=['POST'])
def handle_attendance():
    data = request.get_json()
    employee_id = data.get('employee_id')
    action_type = data.get('type')

    if not employee_id or not action_type:
        return jsonify({"status": "error", "message": "Missing employee ID or action type"}), 400

    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    time_str = now.strftime('%H:%M:%S')

    if action_type == 'in':
        record = AttendanceRecord.query.filter_by(employee_id=employee_id, date=date_str).first()
        if record:
            return jsonify({"status": "error", "message": "You have already checked in today!"}), 400

        status = 'Late' if time_str > '09:00:00' else 'On Time'
        new_record = AttendanceRecord(
            employee_id=employee_id, 
            date=date_str, 
            check_in_time=time_str, 
            check_out_time='-', 
            status=status
        )
        db.session.add(new_record)
        db.session.commit()
        
        return jsonify({
            "status": "success", 
            "message": "Check-in successful",
            "server_time": time_str,
            "attendance_status": status
        })

    elif action_type == 'out':
        record = AttendanceRecord.query.filter_by(employee_id=employee_id, date=date_str).first()
        if not record:
            return jsonify({"status": "error", "message": "No check-in record found for today. Please check in first!"}), 404

        if record.check_out_time != '-':
            return jsonify({"status": "error", "message": "You have already checked out today!"}), 400

        record.check_out_time = time_str
        db.session.commit()
        
        return jsonify({
            "status": "success", 
            "message": "Check-out successful",
            "server_time": time_str
        })

    return jsonify({"status": "error", "message": "Invalid action type"}), 400

# ==========================================
# 4. History API
# ==========================================
@app.route('/api/history', methods=['GET'])
def get_history():
    employee_id = request.args.get('employee_id')
    if employee_id:
        records = AttendanceRecord.query.filter_by(employee_id=employee_id).all()
    else:
        records = AttendanceRecord.query.all()

    result = []
    for r in records:
        # For each attendance record, we also want to fetch the employee's name from the User table
        user = User.query.filter_by(employee_id=r.employee_id).first()
        emp_name = user.name if user else "Unknown" 

        result.append({
            "Employee ID": r.employee_id,
            "Name": emp_name,             
            "Date": r.date,
            "Check In Time": r.check_in_time,
            "Check Out Time": r.check_out_time,
            "Status": r.status
        })
    return jsonify(result)

# ==========================================
# 5. Admin Manual Entry API
# ==========================================
@app.route('/api/admin/manual-entry', methods=['POST'])
def manual_entry():
    data = request.get_json()
    new_record = AttendanceRecord(
        employee_id=data.get('employee_id'),
        date=data.get('date'),
        check_in_time=data.get('check_in'),
        check_out_time=data.get('check_out'),
        status='Manual Entry',
        updated_by=data.get('admin_id')
    )
    db.session.add(new_record)
    db.session.commit()
    return jsonify({"status": "success"})

# ==========================================
# 6. Admin Authentication API
# ==========================================
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json()
    admin_id = data.get('admin_id')
    password = data.get('password')

    user = User.query.filter_by(employee_id=admin_id, role='admin').first()
    if user:
        return jsonify({
            "status": "success",
            "admin_id": user.employee_id,
            "admin_name": user.name
        })
    return jsonify({"status": "error", "message": "Invalid admin ID or Password"}), 401

# ==========================================
# 7. Admin Get All Attendance Records API
# ==========================================
@app.route('/api/admin/attendance', methods=['GET'])
def get_all_attendance():
    search = request.args.get('search', '').lower()
    date_filter = request.args.get('date', '')
    
    records = AttendanceRecord.query.all()
    
    result = []
    for r in records:
        user = User.query.filter_by(employee_id=r.employee_id).first()
        emp_name = user.name if user else "Unknown"
        
        # Apply search filter
        if search and search not in r.employee_id.lower() and search not in emp_name.lower():
            continue
        
        # Apply date filter
        if date_filter and r.date != date_filter:
            continue
        
        result.append({
            "id": r.id,
            "employee_id": r.employee_id,
            "name": emp_name,
            "date": r.date,
            "check_in_time": r.check_in_time,
            "check_out_time": r.check_out_time,
            "status": r.status,
            "updated_by": r.updated_by
        })
    
    return jsonify(sorted(result, key=lambda x: (x['date'], x['employee_id']), reverse=True))

# ==========================================
# 8. Admin Update Attendance Record API
# ==========================================
@app.route('/api/admin/attendance/<int:record_id>', methods=['PUT'])
def update_attendance(record_id):
    data = request.get_json()
    record = AttendanceRecord.query.get(record_id)
    
    if not record:
        return jsonify({"status": "error", "message": "Record not found"}), 404
    
    record.check_in_time = data.get('check_in_time', record.check_in_time)
    record.check_out_time = data.get('check_out_time', record.check_out_time)
    record.status = data.get('status', record.status)
    record.updated_by = data.get('admin_id')
    
    db.session.commit()
    return jsonify({"status": "success", "message": "Record updated successfully"})

# ==========================================
# 9. Admin Export to Excel API
# ==========================================
@app.route('/api/admin/export-excel', methods=['GET'])
def export_excel():
    export_type = request.args.get('type', 'all')
    records = AttendanceRecord.query.all()
    
    # Filter records based on type
    if export_type == 'admin':
        records = [r for r in records if 'ADMIN' in r.employee_id]
    elif export_type == 'employee':
        records = [r for r in records if 'ADMIN' not in r.employee_id]
    # 'all' includes all records
    
    wb = Workbook()
    ws = wb.active
    ws.title = "Attendance"
    
    # Add headers
    headers = ["Employee ID", "Name", "Date", "Check In Time", "Check Out Time", "Status", "Updated By"]
    ws.append(headers)
    
    # Style headers with bold font
    header_font = Font(bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="667eea", end_color="667eea", fill_type="solid")
    
    for cell in ws[1]:
        cell.font = header_font
        cell.fill = header_fill
    
    # Add data
    for r in records:
        user = User.query.filter_by(employee_id=r.employee_id).first()
        emp_name = user.name if user else "Unknown"
        
        ws.append([
            r.employee_id,
            emp_name,
            r.date,
            r.check_in_time,
            r.check_out_time,
            r.status,
            r.updated_by if r.updated_by else "-"
        ])
    
    # Adjust column widths
    ws.column_dimensions['A'].width = 15
    ws.column_dimensions['B'].width = 20
    ws.column_dimensions['C'].width = 12
    ws.column_dimensions['D'].width = 15
    ws.column_dimensions['E'].width = 15
    ws.column_dimensions['F'].width = 15
    ws.column_dimensions['G'].width = 15
    
    # Save to BytesIO
    output = BytesIO()
    wb.save(output)
    output.seek(0)
    
    report_type_name = {
        'all': 'all',
        'admin': 'admin',
        'employee': 'employee'
    }.get(export_type, 'all')
    
    return send_file(
        output,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'attendance_report_{report_type_name}_{datetime.now().strftime("%Y%m%d_%H%M%S")}.xlsx'
    )

# ==========================================
# 10. Delete Attendance Record API (Optional)
# ==========================================
@app.route('/api/admin/attendance/<int:record_id>', methods=['DELETE'])
def delete_attendance(record_id):
    record = AttendanceRecord.query.get(record_id)
    
    if not record:
        return jsonify({"status": "error", "message": "Record not found"}), 404
    
    db.session.delete(record)
    db.session.commit()
    return jsonify({"status": "success", "message": "Record deleted successfully"})

# ==========================================
# 11. Page Routes
# ==========================================
@app.route('/')
def home(): 
    return render_template('firstPage.html')

@app.route('/history/history.html')
def history_page(): 
    return render_template('history/history.html')

@app.route('/admin/admin-login.html')
def admin_page():
    return render_template('admin/admin-login.html')

@app.route('/admin/admin-dashboard.html')
def admin_dashboard_page():
    return render_template('admin/admin-dashboard.html')

@app.route('/<path:filename>')
def serve_static(filename): 
    return send_from_directory(frontend_dir, filename)

# ==========================================
# 12. Admin Employee Management API
# ==========================================
@app.route('/api/admin/users', methods=['GET'])
def get_all_users():
    users = User.query.all()
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "employee_id": u.employee_id,
            "name": u.name,
            "role": u.role
        })
    return jsonify(result)

@app.route('/api/admin/users', methods=['POST'])
def create_user():
    data = request.get_json()
    emp_id = data.get('employee_id')
    name = data.get('name')
    password = data.get('password')
    role = data.get('role', 'staff')

    # Prevent creating duplicate employee IDs
    if User.query.filter_by(employee_id=emp_id).first():
        return jsonify({"status": "error", "message": "Employee ID already exists!"}), 400

    new_user = User(
        employee_id=emp_id,
        name=name,
        password=generate_password_hash(password),
        role=role
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"status": "success", "message": f"User {name} added successfully"})

@app.route('/api/admin/users/<string:emp_id>', methods=['DELETE'])
def remove_user(emp_id):
    user = User.query.filter_by(employee_id=emp_id).first()
    
    if not user:
        return jsonify({"status": "error", "message": "User not found"}), 404
        
    # Prevent deletion of the main admin account
    if user.employee_id == 'ADMIN01':
        return jsonify({"status": "error", "message": "Cannot delete the main admin account!"}), 403

    db.session.delete(user)
    db.session.commit()
    return jsonify({"status": "success", "message": "User deleted successfully"})


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        # Create default users if they don't exist
        if not User.query.filter_by(role='admin').first():
            admin1 = User(employee_id='ADMIN01', name='ADMIN User', password=generate_password_hash('admin123'), role='admin')
            staff = User(employee_id='EMP001', name='John Doe', password=generate_password_hash('password123'), role='staff')
            db.session.add_all([admin1, staff])
            db.session.commit()
            print("Default users created: ADMIN01/admin123 and EMP001/password123")
    
    app.run(debug=True, port=3000)