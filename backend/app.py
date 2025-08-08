import sqlite3
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime

print(sqlite3.sqlite_version)