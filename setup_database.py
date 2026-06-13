import pymysql
from config import DB_USERNAME, DB_PASSWORD, DB_HOST, DB_NAME


conn = pymysql.connect(host=DB_HOST, user=DB_USERNAME, password=DB_PASSWORD)
cursor = conn.cursor()

# Create database if it doesn't exist
cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME};")
cursor.execute(f"USE {DB_NAME};")

# Create tables if they don't exist

cursor.execute("""
CREATE TABLE IF NOT EXISTS hero_matchups (
    id INT AUTO_INCREMENT PRIMARY KEY,
    target_hero VARCHAR(255) NOT NULL,
    opposing_hero VARCHAR(255) NOT NULL,
    games_played INT NOT NULL,
    win_rate FLOAT NOT NULL,
    UNIQUE KEY (target_hero, opposing_hero)
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS hero_tips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hero_name VARCHAR(50) NOT NULL,
    tip TEXT NOT NULL
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS manual_hero_counters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hero_name VARCHAR(100) NOT NULL,
    counter_hero VARCHAR(100) NOT NULL,
    reason TEXT
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS manual_item_counters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hero_name VARCHAR(100) NOT NULL,
    item_name VARCHAR(100) NOT NULL,
    reason TEXT
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS fallback_counters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hero_name VARCHAR(50) NOT NULL,
    counter_hero VARCHAR(50) NOT NULL,
    reason TEXT
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS meta_heroes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hero_name VARCHAR(50) NOT NULL
);
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS search_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    query TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
""")


conn.commit()
print(" Tables created")
conn.close()
