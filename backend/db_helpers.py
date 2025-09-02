import os
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv

load_dotenv()

DB_FOLDER = "database"
DB_PATH = os.path.join(DB_FOLDER, "sargo_capstone.db")

# Default credentials from env
ADMIN_USERNAME = os.environ["ADMIN_USERNAME"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
USER_USERNAME = os.environ["USER_USERNAME"]
USER_PASSWORD = os.environ["USER_PASSWORD"]
USER_SECURITY_QUESTION = os.environ["USER_SECURITY_QUESTION"]
USER_SECURITY_ANSWER = os.environ["USER_SECURITY_ANSWER"]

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
    if not account_exists(cursor, ADMIN_USERNAME):
        cursor.execute("""
            INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
            VALUES (?, ?, NULL, NULL, ?)
        """, (
            ADMIN_USERNAME,
            generate_password_hash(ADMIN_PASSWORD),
            "admin"
        ))

    # Receptionist account
    if not account_exists(cursor, USER_USERNAME):
        cursor.execute("""
            INSERT INTO accounts (username, password_hash, security_question, security_answer_hash, role)
            VALUES (?, ?, ?, ?, ?)
        """, (
            USER_USERNAME,
            generate_password_hash(USER_PASSWORD),
            USER_SECURITY_QUESTION,
            generate_password_hash(USER_SECURITY_ANSWER),
            "user"
        ))

def verify_operator_password(password):
    """Verify operator password against database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT password_hash FROM accounts WHERE username = ?", (USER_USERNAME,))
    account = cursor.fetchone()
    conn.close()
    
    if not account or not check_password_hash(account['password_hash'], password):
        return False
    
    return True

def account_exists(cursor, username):
    cursor.execute("SELECT 1 FROM accounts WHERE username = ?", (username,))
    return cursor.fetchone() is not None
