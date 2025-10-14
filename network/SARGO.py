import webbrowser
import os

url = "http://192.168.1.34:5173"

# Specify the path to Microsoft Edge
edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

# Register Edge as a browser
webbrowser.register('edge', None, webbrowser.BackgroundBrowser(edge_path))

# Open the URL in Edge
webbrowser.get('edge').open(url)
