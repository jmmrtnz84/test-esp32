## Setup Instructions

Follow these steps to set up the project environment for the backend:

### 1. Open a PowerShell for the backend
```bash
Ctrl + Shift + `
```

### 2. Go to the backend folder
```bash
cd backend
```
- Note: All steps after this will be executed in this directory

### 3. Create a virtual environment there
```bash
python -m venv venv
```

### 4. Activate the virtual environment

```bash
venv\scripts\activate
```

### 5. Install the dependencies and packages inside the virtual environment

```bash
pip install -r requirements.txt
```

### 6. Create your own local database

1. Create the `database folder` first by using this command:

```bash
mkdir "database"
```

2. Run the following Python script to create the `database file` and initial accounts:

```bash
python create_accounts.py
```

### 7. Environment setup for session handling

1. In the `backend` directory, create `.env` file (not folder).
2. Run this command in the terminal to generate a random 64-character hex string:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

3. Copy the generated random 64-character hex string
4. Open the .env file and add this line:

```bash
SECRET_KEY=the_generated_hex_string
```

- Replace the `the_generated_hex_string` with the hex string you generated

### 8. Run the Flask backend server

```bash
python app.py
```