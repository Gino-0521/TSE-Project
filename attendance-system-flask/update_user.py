from app import app, db, User

def change_employee_name(emp_id, new_name):
    with app.app_context():
        # Check if the employee ID exists in the database
        target_user = User.query.filter_by(employee_id=emp_id).first()
        
        if target_user:
            # Update the user's name and commit the change to the database
            target_user.name = new_name
            # Commit the change to the database
            db.session.commit()
            print(f"✅ Success: Updated {emp_id} to {new_name}")
        else:
            print(f"❌ Error: Employee with ID {emp_id} not found!")

if __name__ == '__main__':
    # This script can be run multiple times to update different users, but it will only update the name of the specified employee ID.
    change_employee_name(emp_id="ADMIN01", new_name="YY")
    
    