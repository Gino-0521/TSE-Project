import os
from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

# Get the current directory of app.py (attendance-system-flask)
current_dir = os.path.dirname(os.path.abspath(__file__))
# Point to the 'firstPage' folder which is a sibling directory
frontend_dir = os.path.join(current_dir, '..', 'firstPage')

# Initialize Flask, explicitly telling it to use frontend_dir for templates
app = Flask(__name__, template_folder=frontend_dir)

# Configure SQLite database
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///attendance.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ==========================================
# Database Model (Table Schema)
# ==========================================
class AttendanceRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.String(50), nullable=False)
    date = db.Column(db.String(20), nullable=False)
    check_in_time = db.Column(db.String(20), nullable=True)
    check_out_time = db.Column(db.String(20), nullable=True)
    status = db.Column(db.String(20), nullable=False)

    def __repr__(self):
        return f"<Record {self.employee_id} on {self.date}>"

# ==========================================
# Page Routes (Matching your exact file paths)
# ==========================================
@app.route('/')
@app.route('/firstPage.html')
def home():
    # Renders the main HTML file from the firstPage directory
    return render_template('firstPage.html')

@app.route('/history/history.html')
def history_page():
    # Renders the history HTML file
    return render_template('history/history.html')

@app.route('/admin/admin-login.html')
def admin_page():
    # Renders the admin HTML file
    return render_template('admin/admin-login.html')

# ==========================================
# Magic Route for Static Files (CSS, JS)
# ==========================================
# This route catches any request for .css or .js files and serves them directly 
# from your firstPage folder. No need to change any paths in your HTML!
@app.route('/<path:filename>')
def serve_static(filename):
    return send_from_directory(frontend_dir, filename)


# ==========================================
# API Routes (Database Operations)
# ==========================================
@app.route('/api/attendance', methods=['POST'])
def handle_attendance():
    # 1. Get data sent from frontend (JavaScript)
    data = request.get_json()
    employee_id = data.get('employee_id')
    action_type = data.get('type') # Expected values: 'in' or 'out'

    if not employee_id or not action_type:
        return jsonify({"status": "error", "message": "Missing employee ID or action type"}), 400

    # 2. Get SERVER time (Secure, cannot be faked by user's PC time)
    now = datetime.now()
    date_str = now.strftime('%Y-%m-%d')
    time_str = now.strftime('%H:%M:%S')

    if action_type == 'in':
        # Check if the employee already checked in today
        existing_record = AttendanceRecord.query.filter_by(employee_id=employee_id, date=date_str).first()
        if existing_record:
            return jsonify({"status": "error", "message": "You have already checked in today!"}), 400

        # Determine if Late (After 09:00:00)
        status = 'Late' if time_str > '09:00:00' else 'On Time'

        # Create and save new database record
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
        # Find today's check-in record for this employee
        record = AttendanceRecord.query.filter_by(employee_id=employee_id, date=date_str).first()
        if not record:
            return jsonify({"status": "error", "message": "No check-in record found for today. Please check in first!"}), 404

        if record.check_out_time != '-':
            return jsonify({"status": "error", "message": "You have already checked out today!"}), 400

        # Update the existing record with check-out time
        record.check_out_time = time_str
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Check-out successful",
            "server_time": time_str
        })
    

@app.route('/api/history', methods=['GET'])
def get_history():
    # Retrieve the employee_id from the URL query parameters
    employee_id = request.args.get('employee_id')
    
    if employee_id:
        # If an ID is provided, fetch only that employee's records
        records = AttendanceRecord.query.filter_by(employee_id=employee_id).all()
    else:
        # If no ID is provided (for Admin view), fetch ALL records
        records = AttendanceRecord.query.all()

    # Format the data into a list of dictionaries for JSON response
    result = []
    for r in records:
        result.append({
            "Employee ID": r.employee_id,
            "Date": r.date,
            "Check In Time": r.check_in_time,
            "Check Out Time": r.check_out_time,
            "Status": r.status
        })
        
    return jsonify(result)


# Run the server
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("Database initialized.")
    
    app.run(debug=True, port=5000)