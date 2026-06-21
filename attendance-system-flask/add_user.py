# add_user.py
from app import app, db, User
from werkzeug.security import generate_password_hash

def add_new_account(emp_id, name, password, role):
    with app.app_context():
        #check if the employee ID already exists
        existing_user = User.query.filter_by(employee_id=emp_id).first()
        if existing_user:
            print(f"❌ error: account {emp_id} already exists!")
            return

        #if not, create a new user and add to the database
        new_user = User(
            employee_id=emp_id, 
            name=name, 
            password=generate_password_hash(password), 
            role=role
        )
        
        # add and commit the new user to the database
        db.session.add(new_user)
        db.session.commit()
        print(f"✅ Success: Added {role} account: {emp_id} ({name})")

if __name__ == '__main__':
    # This script can be run multiple times to add more users, but it will prevent duplicates based on employee ID.
    print("--- User Account Addition Tool ---")
    add_new_account(emp_id="ADMIN02", name="HK", password="admin234", role="admin")
    add_new_account(emp_id="ADMIN03", name="GL", password="admin345", role="admin")
    add_new_account(emp_id="ADMIN04", name="INA", password="admin456", role="admin")
    add_new_account(emp_id="EMP002", name="Alice Smith", password="password123", role="staff")
    add_new_account(emp_id="EMP003", name="Bob Jones", password="password123", role="staff")