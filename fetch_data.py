import requests
import pymysql
import json
from config import OPENDOTA_API_URL, DB_USERNAME, DB_PASSWORD, DB_HOST, DB_NAME


conn = pymysql.connect(host=DB_HOST, user=DB_USERNAME, password=DB_PASSWORD, database=DB_NAME)
cursor = conn.cursor()

# Fetch hero data from opendota and map their ids to localized names
def fetch_hero_data():
    response = requests.get(f"{OPENDOTA_API_URL}/heroes")
    if response.status_code == 200:
        heroes = response.json()
        return {hero["id"]: hero["localized_name"] for hero in heroes}
    else:
        print(" Failed to fetch hero data.")
        return {}

# Save hero id to name mapping in a json file
hero_mapping = fetch_hero_data()
with open("hero_mapping.json", "w") as f:
    json.dump(hero_mapping, f, indent=2)

# Fetch and store hero matchups data into the database
# Uses the JSON  file because opendota only returns hero ids in hero matchups.
def fetch_and_store_hero_matchups():
    for hero_id, hero_name in hero_mapping.items():
        response = requests.get(f"{OPENDOTA_API_URL}/heroes/{hero_id}/matchups")

        if response.status_code == 200:
            matchups = response.json()

            for matchup in matchups:
                if matchup["games_played"] > 0:
                    win_rate = 1 - (matchup["wins"] / matchup["games_played"])

                    
                    sql = """
                    INSERT INTO hero_matchups (target_hero, opposing_hero, games_played, win_rate)
                    VALUES (%s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE 
                    games_played = VALUES(games_played),
                    win_rate = VALUES(win_rate);
                    """
                    cursor.execute(sql, (hero_name, hero_mapping.get(matchup["hero_id"], "Unknown Hero"), matchup["games_played"], round(win_rate * 100, 2)))

            conn.commit()
            print(f"Updated matchups for {hero_name}!")
        else:
            print(f"Failed to fetch matchups for {hero_name}")

fetch_and_store_hero_matchups()
conn.close()
