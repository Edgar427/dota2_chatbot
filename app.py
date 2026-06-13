from flask import Flask, jsonify, request,session
import pymysql
from config import DB_USERNAME, DB_PASSWORD, DB_HOST, DB_NAME
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load variables from the .env file
load_dotenv() 

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD")

# Enable cors for the admin login part
app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY")
CORS(app, supports_credentials=True)  



# Connect to MySQL Database
def get_db_connection():
    return pymysql.connect(host=DB_HOST, user=DB_USERNAME, password=DB_PASSWORD, database=DB_NAME, cursorclass=pymysql.cursors.DictCursor)


# Store user queries for most searched
def log_search(query):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO search_logs (query) VALUES (%s)", (query,))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"Logging failed: {e}")


# Get opendota counters for a hero
@app.route('/get_counters', methods=['GET'])
def get_counters():
    hero_name = request.args.get('hero')  
    
    if not hero_name:
        return jsonify({"error": "Please provide a hero name"}), 400
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # Matches over 100 to improve accuracy
        query = """
        SELECT opposing_hero, win_rate
        FROM hero_matchups
        WHERE target_hero = %s AND games_played >= 100
        ORDER BY win_rate ASC
        LIMIT 5;
        """
        cursor.execute(query, (hero_name,))
        counters = cursor.fetchall()
        
        conn.close()

        if not counters:
            return jsonify({"error": f"No counter data found for hero: {hero_name}"}), 404
        
        log_search(f"hero counters for {hero_name}")


        return jsonify({"hero": hero_name, "counters": counters})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
    
# Get the manual hero counters
@app.route('/manual_counters', methods=['GET'])
def manual_counters():
    hero_name = request.args.get('hero')  

    if not hero_name:
        return jsonify({"error": "Please provide a hero name"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = """
        SELECT counter_hero, reason
        FROM manual_hero_counters
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero_name,))
        counters = cursor.fetchall()

        conn.close()

        if not counters:
            return jsonify({"error": f"No manual counters found for hero: {hero_name}"}), 404
        
        
        log_search(f"hero counters for {hero_name}")


        return jsonify({"hero": hero_name, "counters": counters})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
    
# Get the item counters(manual)
@app.route('/item_counters', methods=['GET'])
def item_counters():
    hero_name = request.args.get('hero')

    if not hero_name:
        return jsonify({"error": "Please provide a hero name"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = """
        SELECT item_name, reason
        FROM manual_item_counters
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero_name,))
        counters = cursor.fetchall()

        conn.close()

        if not counters:
            return jsonify({"error": f"No item counters found for {hero_name}"}), 404


        log_search(f"item counters for {hero_name}")

        return jsonify({"hero": hero_name, "item_counters": counters})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

# Get the most searched queries in last 7 days
@app.route('/most_searched', methods=['GET'])
def most_searched():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT query, COUNT(*) as count
            FROM search_logs
            WHERE timestamp >= NOW() - INTERVAL 7 DAY
            GROUP BY query
            ORDER BY count DESC
            LIMIT 3;
        """)
        results = cursor.fetchall()
        conn.close()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

# Get the tips for heroes
@app.route('/tips', methods=['GET'])
def get_tips():
    hero_name = request.args.get('hero')
    if not hero_name:
        return jsonify({"error": "Please provide a hero name"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = """
        SELECT tip
        FROM hero_tips
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero_name,))
        tips = cursor.fetchall()
        conn.close()

        if not tips:
            return jsonify({"error": f"No tips found for {hero_name}"}), 404

        log_search(f"tips when playing against {hero_name}")

        return jsonify({"hero": hero_name, "tips": [t['tip'] for t in tips]})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Get the allternative counters
@app.route("/fallback_counters", methods=["GET"])
def get_fallback_counters():
    hero_name = request.args.get("hero")
    if not hero_name:
        return jsonify({"error": "Please provide a hero name"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        SELECT counter_hero, reason
        FROM fallback_counters
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero_name,))
        results = cursor.fetchall()
        conn.close()

        return jsonify({"fallback_counters": results})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ADMIN PANEL PART

# Hero counters part
# Get all the hero counters for a hero (manual counters)
@app.route('/admin/hero_counters/<hero>', methods=['GET'])
def get_hero_counters_admin(hero):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        SELECT id, hero_name, counter_hero, reason
        FROM manual_hero_counters
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero,))
        results = cursor.fetchall()
        conn.close()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# To add a new counter
@app.route('/admin/hero_counters', methods=['POST'])
def add_hero_counter():
    data = request.json
    hero = data.get('hero_name')
    counter = data.get('counter_hero')
    reason = data.get('reason')

    if not hero or not counter or not reason:
        return jsonify({"error": "Missing hero_name, counter_hero or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        INSERT INTO manual_hero_counters (hero_name, counter_hero, reason)
        VALUES (%s, %s, %s)
        """
        cursor.execute(query, (hero, counter, reason))
        conn.commit()
        conn.close()
        return jsonify({"message": "Counter added successfully!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# To update/edit a counter
@app.route('/admin/hero_counters/<int:id>', methods=['PUT'])
def update_hero_counter(id):
    data = request.json
    counter = data.get('counter_hero')
    reason = data.get('reason')

    if not counter or not reason:
        return jsonify({"error": "Missing counter_hero or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        UPDATE manual_hero_counters
        SET counter_hero = %s, reason = %s
        WHERE id = %s
        """
        cursor.execute(query, (counter, reason, id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Counter updated successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Delete a counter
@app.route('/admin/hero_counters/<int:id>', methods=['DELETE'])
def delete_hero_counter(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM manual_hero_counters WHERE id = %s", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Counter deleted successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

# Item counters part
# Get all item counters for a hero
@app.route('/admin/item_counters/<hero>', methods=['GET'])
def get_item_counters_admin(hero):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        SELECT id, hero_name, item_name, reason
        FROM manual_item_counters
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero,))
        results = cursor.fetchall()
        conn.close()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Add a new item counter for a hero
@app.route('/admin/item_counters', methods=['POST'])
def add_item_counter():
    data = request.json
    hero = data.get('hero_name')
    item = data.get('item_name')
    reason = data.get('reason')

    if not hero or not item or not reason:
        return jsonify({"error": "Missing hero_name, item_name, or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        INSERT INTO manual_item_counters (hero_name, item_name, reason)
        VALUES (%s, %s, %s)
        """
        cursor.execute(query, (hero, item, reason))
        conn.commit()
        conn.close()
        return jsonify({"message": "Item counter added!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# To edit an item counter
@app.route('/admin/item_counters/<int:id>', methods=['PUT'])
def update_item_counter(id):
    data = request.json
    item = data.get('item_name')
    reason = data.get('reason')

    if not item or not reason:
        return jsonify({"error": "Missing item_name or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        UPDATE manual_item_counters
        SET item_name = %s, reason = %s
        WHERE id = %s
        """
        cursor.execute(query, (item, reason, id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Item counter updated!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Delete an item counter
@app.route('/admin/item_counters/<int:id>', methods=['DELETE'])
def delete_item_counter(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM manual_item_counters WHERE id = %s", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Item counter deleted!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Tips part
# Get all tips for a hero
@app.route('/admin/tips/<hero>', methods=['GET'])
def get_tips_admin(hero):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        query = """
        SELECT id, hero_name, tip
        FROM hero_tips
        WHERE LOWER(hero_name) = LOWER(%s)
        """
        cursor.execute(query, (hero,))
        results = cursor.fetchall()
        conn.close()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Add a tip
@app.route('/admin/tips', methods=['POST'])
def add_tip():
    data = request.json
    hero = data.get('hero_name')
    tip = data.get('tip')

    if not hero or not tip:
        return jsonify({"error": "Missing hero_name or tip"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO hero_tips (hero_name, tip) VALUES (%s, %s)", (hero, tip)
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Tip added!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# To update a tip for a hero
@app.route('/admin/tips/<int:id>', methods=['PUT'])
def update_tip(id):
    data = request.json
    tip = data.get('tip')

    if not tip:
        return jsonify({"error": "Missing tip text"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE hero_tips SET tip = %s WHERE id = %s", (tip, id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Tip updated!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Delete a hero's tip
@app.route('/admin/tips/<int:id>', methods=['DELETE'])
def delete_tip(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM hero_tips WHERE id = %s", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Tip deleted!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# Fallback counters part
# Get all alt counters for a hero
@app.route('/admin/fallback_counters/<hero>', methods=['GET'])
def get_fallback_counters_admin(hero):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, hero_name, counter_hero, reason FROM fallback_counters WHERE LOWER(hero_name) = LOWER(%s)",
            (hero,))
        results = cursor.fetchall()
        conn.close()
        return jsonify(results)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
# Add an alt counter for ahero
@app.route('/admin/fallback_counters', methods=['POST'])
def add_fallback_counter():
    data = request.json
    hero = data.get('hero_name')
    counter = data.get('counter_hero')
    reason = data.get('reason')

    if not hero or not counter or not reason:
        return jsonify({"error": "Missing hero_name, counter_hero, or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO fallback_counters (hero_name, counter_hero, reason) VALUES (%s, %s, %s)",
            (hero, counter, reason))
        conn.commit()
        conn.close()
        return jsonify({"message": "Fallback counter added!"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Edit an alt counter for a hero
@app.route('/admin/fallback_counters/<int:id>', methods=['PUT'])
def update_fallback_counter(id):
    data = request.json
    counter = data.get('counter_hero')
    reason = data.get('reason')

    if not counter or not reason:
        return jsonify({"error": "Missing counter_hero or reason"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE fallback_counters SET counter_hero = %s, reason = %s WHERE id = %s",
            (counter, reason, id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Fallback counter updated!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Delete an alt counter for a hero
@app.route('/admin/fallback_counters/<int:id>', methods=['DELETE'])
def delete_fallback_counter(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM fallback_counters WHERE id = %s", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Fallback counter deleted!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Get all meta heroes
@app.route('/admin/meta_heroes', methods=['GET'])
def get_meta_heroes():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM meta_heroes")
        heroes = cursor.fetchall()
        conn.close()
        return jsonify(heroes)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Add new meta heroes
@app.route('/admin/meta_heroes', methods=['POST'])
def add_meta_hero():
    data = request.get_json()
    hero_name = data.get("hero_name")

    if not hero_name:
        return jsonify({"error": "Hero name is required"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO meta_heroes (hero_name) VALUES (%s)", (hero_name,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Hero added successfully!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Update meta heroes
@app.route('/admin/meta_heroes/<int:id>', methods=['PUT'])
def update_meta_hero(id):
    data = request.get_json()
    hero_name = data.get("hero_name")

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE meta_heroes SET hero_name = %s WHERE id = %s", (hero_name, id))
        conn.commit()
        conn.close()
        return jsonify({"message": "Hero updated!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Delete a meta hero
@app.route('/admin/meta_heroes/<int:id>', methods=['DELETE'])
def delete_meta_hero(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM meta_heroes WHERE id = %s", (id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Hero deleted!"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Admin authentication part
# Authenticates the admin by checking credentials
# Sets session if credentials are correct
@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        session["logged_in"] = True
        return jsonify({"message": "Login successful!"})
    else:
        return jsonify({"error": "Invalid username or password"}), 401


# Check if admin is currently logged in
@app.route('/check-auth', methods=['GET'])
def check_auth():
    if session.get("logged_in"):
        return jsonify({"authenticated": True})
    return jsonify({"authenticated": False}), 401


#Logs out admin
@app.route('/logout', methods=['POST'])
def logout():
    session.pop("logged_in", None)
    return jsonify({"message": "Logged out"})


# TEST
@app.route('/test', methods=['GET'])
def test():
    return jsonify({"message": "API is running successfully!"})

# Run the Flask App
if __name__ == '__main__':
    app.run(debug=True)
