from flask import Flask
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Blueprints
from routes.login import login_bp
from routes.sessions import sessions_bp
from routes.payments import payments_bp
from routes.exports import exports_bp
from routes.sales import sales_bp
from routes.button_control import button_control_bp
from routes.activity_log import activity_log_bp 

from db_helpers import init_db
from services.mqtt_service import init_mqtt_service
from services.database_service import init_button_states_db

from services.session_service import restore_sessions_from_db
from services.payment_service import restore_payments_from_db
from services.activity_log_service import init_activity_log_db
from services.button_control_service import restore_button_states_from_db

load_dotenv()
 
# Initialize DB on app start
init_db()
init_button_states_db()
init_activity_log_db()

app = Flask(__name__)
CORS(app, supports_credentials=True)

# Session management
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

# Blueprints for routing
app.register_blueprint(login_bp)
app.register_blueprint(sessions_bp)
app.register_blueprint(payments_bp)
app.register_blueprint(exports_bp)
app.register_blueprint(sales_bp)
app.register_blueprint(activity_log_bp)
app.register_blueprint(button_control_bp)

# Initialize MQTT service
mqtt_service = init_mqtt_service(
    broker_host=os.environ.get("MQTT_BROKER_HOST", "192.168.1.92"),
    broker_port=int(os.environ.get("MQTT_BROKER_PORT", 1883))
)

restore_sessions_from_db()
restore_payments_from_db()
restore_button_states_from_db()

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)