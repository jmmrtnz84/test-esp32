from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv
from routes.login import login_bp

load_dotenv()

app = Flask(__name__)
CORS(app, supports_credentials=True)

# Session key for session management
app.config['SESSION_KEY'] = os.environ.get('SESSION_KEY')

app.register_blueprint(login_bp)

if __name__ == '__main__':
    app.run(debug=True)
