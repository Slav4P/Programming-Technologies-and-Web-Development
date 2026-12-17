import os
from pathlib import Path
from dotenv import load_dotenv
import psycopg
from psycopg.rows import dict_row

ROOT = Path(__file__).resolve().parent
load_dotenv(ROOT / '.env')


def connect():
    return psycopg.connect(os.environ['DATABASE_URL'], row_factory=dict_row)


def initialize():
    with connect() as db:
        db.execute('SELECT pg_advisory_xact_lock(531203)')
        db.execute((ROOT / 'sql/schema.sql').read_text(encoding='utf8'))
        if not db.execute('SELECT 1 FROM gallery_setup WHERE version=1').fetchone():
            db.execute((ROOT / 'sql/seed.sql').read_text(encoding='utf8'))
