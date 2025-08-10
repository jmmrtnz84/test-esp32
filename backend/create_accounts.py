from werkzeug.security import generate_password_hash
import sqlite3

# Connect to the DB
conn = sqlite3.connect("database/sargo_capstone.db")
cursor = conn.cursor()

# Create table
cursor.execute("""
CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    security_question TEXT,
    security_answer_hash TEXT,
    role TEXT NOT NULL
)
""")

# Admin account
admin_username = "admin"
admin_password = "legendslangnakakaalam"
admin_password_hash = generate_password_hash(admin_password)

cursor.execute("""
    INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
    VALUES (?, ?, NULL, NULL, ?)
""", (admin_username, admin_password_hash, "admin"))

# Receptionist account
rec_username = "sargocsp"
rec_password = "ilovekaisotto"
rec_question = "Name of first pet"
rec_answer = "Cater"

rec_password_hash = generate_password_hash(rec_password)
rec_answer_hash = generate_password_hash(rec_answer)

cursor.execute("""
    INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
    VALUES (?, ?, ?, ?, ?)
""", (rec_username, rec_password_hash, rec_question, rec_answer_hash, "user"))

# Save and close
conn.commit()
conn.close()

print("Accounts created successfully.")
