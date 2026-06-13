FOLDER STRUCTURE
the backend code is located in the root directory

the frontend code is inside the frontend subfolder

main app logic: frontend/src

admin panel components: frontend/src/admin

logos are in frontend/public


INSTALLATION INSTRUCTIONS

navigate to root folder

cd dota2_chatbot  

and run pip install -r requirements.txt in the terminal to install the python dependencies


DATABASE
to setup the database, run these, 
python setup_database.py , will set up the database and the required tables
python import_seed_data.py, this will insert example data from the seed_data.json
python fetch_data.py, this will get data from opendota and insert them into the database

TO TEST CHATBOT
start the backend, run python app.py in the terminal

start the frontend, 

navigate to frontend folder, in the terminal go to cd frontend,

and run, npm install, to install the dependencies, 

then start the dev server, npm run dev

NOTE
The frontend is configured to run on http://127.0.0.1:5173 (see vite.config.js). This is so that it matches the backend's cors settings.(had a cors mismatch issue)

.env files variables, env is already included in the root for convenience
set up an .env file with
# Admin login credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_password

# Flask secret key
FLASK_SECRET_KEY=super_secret_key_69420

# Database credentials
DB_USERNAME=root
DB_PASSWORD=
DB_HOST=localhost
DB_NAME=dota2_db