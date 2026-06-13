import json
import pymysql
from config import DB_USERNAME, DB_PASSWORD, DB_HOST, DB_NAME

# Load the json file
with open("seed_data.json", "r", encoding="utf-8") as f:
    data = json.load(f)

# Connect to database
conn = pymysql.connect(host=DB_HOST, user=DB_USERNAME, password=DB_PASSWORD, database=DB_NAME)
cursor = conn.cursor()

# Insert hero counters from the json file
if "manual_hero_counters" in data:
    for entry in data["manual_hero_counters"]:
        cursor.execute(
            "INSERT INTO manual_hero_counters (hero_name, counter_hero, reason) VALUES (%s, %s, %s)",
            (entry["hero_name"], entry["counter_hero"], entry["reason"])
        )

# Insert item counters form the json file
if "manual_item_counters" in data:
    for entry in data["manual_item_counters"]:
        cursor.execute(
            "INSERT INTO manual_item_counters (hero_name, item_name, reason) VALUES (%s, %s, %s)",
            (entry["hero_name"], entry["item_name"], entry["reason"])
        )

# Insert tips from the json file
if "hero_tips" in data:
    for entry in data["hero_tips"]:
        cursor.execute(
            "INSERT INTO hero_tips (hero_name, tip) VALUES (%s, %s)",
            (entry["hero_name"], entry["tip"])
        )

# Insert alt counters from the json file
if "fallback_counters" in data:
    for entry in data["fallback_counters"]:
        cursor.execute(
            "INSERT INTO fallback_counters (hero_name, counter_hero, reason) VALUES (%s, %s, %s)",
            (entry["hero_name"], entry["counter_hero"], entry["reason"])
        )

# Insert meta heroes
if "meta_heroes" in data:
    for entry in data["meta_heroes"]:
        cursor.execute(
            "INSERT INTO meta_heroes (hero_name) VALUES (%s)",
            (entry["hero_name"],)
        )

conn.commit()
print(" Seed data inserted successfully!")
conn.close()
