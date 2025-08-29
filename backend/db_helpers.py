import os
import sqlite3
from werkzeug.security import generate_password_hash

DB_FOLDER = "database"
DB_PATH = os.path.join(DB_FOLDER, "sargo_capstone.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    # Ensure folder exists
    os.makedirs(DB_FOLDER, exist_ok=True)

    conn = get_db_connection()
    cursor = conn.cursor()

    # Create accounts table if it doesn't exist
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

    # Seed default accounts only if they don't exist
    seed_accounts(cursor)

    conn.commit()
    conn.close()

def seed_accounts(cursor):
    # Admin account
    if not account_exists(cursor, "admin"):
        cursor.execute("""
            INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
            VALUES (?, ?, NULL, NULL, ?)
        """, (
            "admin",
            generate_password_hash("legendslangnakakaalam"),
            "admin"
        ))

    # Receptionist account
    if not account_exists(cursor, "sargocsp"):
        cursor.execute("""
            INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
            VALUES (?, ?, ?, ?, ?)
        """, (
            "sargocsp",
            generate_password_hash("ilovekaisotto"),
            "Name of first pet",
            generate_password_hash("Cater"),
            "user"
        ))

def account_exists(cursor, username):
    cursor.execute("SELECT 1 FROM accounts WHERE username = ?", (username,))
    return cursor.fetchone() is not None
