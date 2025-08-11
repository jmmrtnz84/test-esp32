from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv
from routes.login import login_bp

load_dotenv()

app = Flask(__name__)
CORS(app, supports_credentials=True)

# Secret key for session management
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

app.register_blueprint(login_bp)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
