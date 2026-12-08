import sqlite3
from datetime import datetime, timedelta
from app import init_db, DB_PATH

init_db()
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Clear existing demo rows
cursor.execute("DELETE FROM complaints")
cursor.execute("DELETE FROM clusters")

now = datetime.utcnow()

clusters_data = [
    (1, "Deep Pothole Crater near Yelahanka New Town Bus Stand", "Pothole & Road Damage", "Critical", 13.0998, 77.5842, "Yelahanka Ward 4", 6, "In-Progress"),
    (2, "Overflowing Garbage Dump on Doddaballapur Main Road", "Garbage Accumulation", "High", 13.1052, 77.5915, "Yelahanka Ward 2", 4, "Reported"),
    (3, "Burst Cauvery Water Pipeline Flooding Crossroad", "Water Leakage & Drainage", "Critical", 13.0945, 77.5960, "Sahakarnagar Ward 7", 5, "In-Progress"),
    (4, "Non-Functional LED Streetlights along Jakkur Aerodrome Stretch", "Streetlight Failure", "High", 13.0821, 77.5988, "Jakkur Ward 5", 3, "Pending"),
    (5, "Blocked Stormwater Drain Causing Stagnant Water", "Water Leakage & Drainage", "Medium", 13.1012, 77.6021, "Kogilu Ward 3", 2, "Reported"),
    (6, "Broken Asphalt Patch at Judicial Layout Circle", "Pothole & Road Damage", "Low", 13.0910, 77.5795, "Yelahanka Ward 4", 1, "Resolved"),
]

for c in clusters_data:
    cursor.execute("""
        INSERT INTO clusters (id, title, category, severity, lat, lng, ward, report_count, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (*c, (now - timedelta(days=2)).isoformat(), now.isoformat()))

complaints_data = [
    (1, "Arjun K.", "Huge pothole right before the bus stop, two bikes nearly skidded.", 13.0998, 77.5842),
    (1, "Priya S.", "Massive road crater filled with rainwater near Yelahanka bus stand.", 13.0999, 77.5843),
    (1, "Rohan M.", "Dangerous pit on the main road, causing heavy traffic jam every evening.", 13.0997, 77.5841),
    (1, "Sneha R.", "Same pothole getting bigger after rain, please fix urgently.", 13.0998, 77.5840),
    (1, "Karthik V.", "Damaged asphalt near bus stand entrance.", 13.0999, 77.5842),
    (1, "Divya N.", "Deep pothole near Yelahanka New Town stop.", 13.0998, 77.5842),

    (2, "Meera T.", "Garbage not cleared for 4 days on Doddaballapur road corner.", 13.1052, 77.5915),
    (2, "Vikram D.", "Foul smell and stray dogs around overflowing trash pile.", 13.1053, 77.5916),
    (2, "Ananya P.", "Waste pile blocking half the footpath near main road.", 13.1051, 77.5914),
    (2, "Suresh B.", "Uncollected municipal garbage heap.", 13.1052, 77.5915),

    (3, "Nikhil G.", "Clean drinking water gushing out of broken underground pipe.", 13.0945, 77.5960),
    (3, "Pooja H.", "Water pipeline burst flooding entire 4th cross road.", 13.0946, 77.5961),
    (3, "Rahul J.", "Severe water wastage from leaking main valve.", 13.0944, 77.5959),
    (3, "Kavya L.", "Road submerged due to pipe leak.", 13.0945, 77.5960),
    (3, "Manoj K.", "Urgent plumbing repair needed, water pressure dropped in houses.", 13.0945, 77.5962),

    (4, "Deepak R.", "Four consecutive streetlights pitch dark near Jakkur stretch.", 13.0821, 77.5988),
    (4, "Shweta M.", "Unsafe walking at night due to dead street lamps.", 13.0822, 77.5989),
    (4, "Harish S.", "Streetlight pole flickering and off since Tuesday.", 13.0820, 77.5987),

    (5, "Aishwarya K.", "Drainage grate clogged with plastic waste.", 13.1012, 77.6021),
    (5, "Tarun P.", "Water logging near Kogilu junction because drain is blocked.", 13.1013, 77.6022),

    (6, "Varun S.", "Uneven road patch near Judicial Layout circle.", 13.0910, 77.5795),
]

for idx, (cid, name, desc, lat, lng) in enumerate(complaints_data):
    cursor.execute("""
        INSERT INTO complaints (cluster_id, citizen_name, description, lat, lng, image_url, created_at)
        VALUES (?, ?, ?, ?, ?, '', ?)
    """, (cid, name, desc, lat, lng, (now - timedelta(hours=idx * 2)).isoformat()))

conn.commit()
conn.close()
print("✅ Seeded 21 raw citizen reports consolidated into 6 intelligent clusters (71.4% reduction)!")