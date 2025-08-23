from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv
from routes.login import login_bp
from routes.sessions import sessions_bp
from db_helpers import init_db

load_dotenv()

# Initialize DB on app start
init_db()

app = Flask(__name__)
CORS(app, supports_credentials=True, origins=['http://localhost:5173',
                                              'http://192.168.1.6:5173',
                                              'http://*:5173'
                                               ])

# Session management
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

# Blueprints for routing
app.register_blueprint(login_bp)
app.register_blueprint(sessions_bp)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)