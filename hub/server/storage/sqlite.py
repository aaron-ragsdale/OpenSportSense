"""Local workspace store. No network or cloud dependency."""
import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from .schema import Conflict, Invalid, dump, equivalent, identifier, now, record_type, validate, validate_backup, wire_size, FORMAT, MAX_BACKUP

class Storage:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connection() as db:
            version = db.execute("PRAGMA user_version").fetchone()[0]
            if version not in (0, 1):
                raise RuntimeError("Unsupported database version")
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("""CREATE TABLE IF NOT EXISTS records (
                type TEXT NOT NULL, id TEXT NOT NULL,
                app_id TEXT, profile_id TEXT, created_at TEXT NOT NULL,
                body TEXT NOT NULL, PRIMARY KEY(type,id)
            )""")
            db.execute("CREATE INDEX IF NOT EXISTS records_app ON records(app_id,profile_id,created_at)")
            db.execute("PRAGMA user_version=1")

    @contextmanager
    def connection(self, write=False):
        db = sqlite3.connect(self.path, timeout=10)
        try:
            db.execute("PRAGMA synchronous=FULL")
            if write:
                db.execute("BEGIN IMMEDIATE")
            yield db
            db.commit()
        except BaseException:
            db.rollback()
            raise
        finally:
            db.close()

    @staticmethod
    def _get(db, kind, key):
        row = db.execute("SELECT body FROM records WHERE type=? AND id=?", (kind, key)).fetchone()
        return json.loads(row[0]) if row else None

    @staticmethod
    def _put(db, record):
        db.execute("""INSERT INTO records (type,id,app_id,profile_id,created_at,body)
            VALUES (?,?,?,?,?,?) ON CONFLICT(type,id) DO UPDATE SET body=excluded.body""",
            (record["type"],record["id"],record["appId"],record["profileId"],record["createdAt"],dump(record)))

    def get(self, kind, key):
        with self.connection() as db:
            return self._get(db, record_type(kind), identifier(key))

    def list(self, kind=None, app=None, profile=None):
        clauses, args = [], []
        for column, value, check in (("type",kind,record_type),("app_id",app,identifier),("profile_id",profile,identifier)):
            if value is not None:
                clauses.append(column + "=?")
                args.append(check(value))
        query = "SELECT body FROM records" + (" WHERE " + " AND ".join(clauses) if clauses else "") + " ORDER BY created_at DESC, type, id"
        with self.connection() as db:
            return [json.loads(row[0]) for row in db.execute(query,args)]

    def write(self, record, create_only=False):
        record = validate(record)
        with self.connection(write=True) as db:
            old = self._get(db, record["type"], record["id"])
            if old is not None:
                if create_only or record["type"] == "session":
                    raise Conflict("Record already exists")
                if (old["appId"],old["profileId"]) != (record["appId"],record["profileId"]):
                    raise Conflict("Record ownership cannot change")
                record["createdAt"] = old["createdAt"]
                record["updatedAt"] = max(record["updatedAt"], old["createdAt"])
            self._put(db, record)
        return record

    def remove(self, kind, key):
        with self.connection(write=True) as db:
            db.execute("DELETE FROM records WHERE type=? AND id=?", (record_type(kind),identifier(key)))

    def merge(self, backup):
        records = validate_backup(backup)
        result = dict(imported=0, duplicates=0, conflicts=[])
        with self.connection(write=True) as db:
            for record in records:
                old = self._get(db, record["type"], record["id"])
                if old is None:
                    self._put(db, record)
                    result["imported"] += 1
                elif equivalent(old, record):
                    result["duplicates"] += 1
                else:
                    result["conflicts"].append(dict(type=record["type"],id=record["id"]))
        return result

    def export(self):
        backup = dict(format=FORMAT,schemaVersion=1,exportedAt=now(),records=self.list())
        if wire_size(backup) > MAX_BACKUP:
            raise Invalid("Workspace exceeds 25 MiB portable backup limit")
        return backup
