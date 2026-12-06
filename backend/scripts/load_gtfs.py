import csv, os, pathlib
import psycopg
from dotenv import load_dotenv

load_dotenv()
D = pathlib.Path("data/raw/cta_gtfs")
conn = psycopg.connect(
    host="localhost",
    dbname=os.environ["POSTGRES_DB"],
    user=os.environ["POSTGRES_USER"],
    password=os.environ["POSTGRES_PASSWORD"],
)

def rows(name):
    with open(D / name, newline="", encoding="utf-8-sig") as f:
        yield from csv.DictReader(f)

with conn, conn.cursor() as cur:
    cur.execute(open("backend/scripts/schema.sql").read())
    cur.execute("TRUNCATE routes, stops, shapes")
    cur.executemany(
        "INSERT INTO routes VALUES (%s,%s,%s,%s,%s)",
        [(r["route_id"], r.get("route_short_name"), r.get("route_long_name"),
          int(r["route_type"]), r.get("route_color")) for r in rows("routes.txt")])
    cur.executemany(
        "INSERT INTO stops VALUES (%s,%s,ST_SetSRID(ST_MakePoint(%s,%s),4326))",
        [(r["stop_id"], r["stop_name"], float(r["stop_lon"]), float(r["stop_lat"]))
         for r in rows("stops.txt")])
    cur.executemany(
        "INSERT INTO shapes VALUES (%s,%s,ST_SetSRID(ST_MakePoint(%s,%s),4326))",
        [(r["shape_id"], int(r["shape_pt_sequence"]), float(r["shape_pt_lon"]),
          float(r["shape_pt_lat"])) for r in rows("shapes.txt")])
print("done")