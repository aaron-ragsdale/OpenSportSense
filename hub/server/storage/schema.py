"""OpenSportSense SDK v1 wire contract."""
import datetime as dt
import json
import math
import re

TYPES = {"session", "profile", "project", "settings"}
MAX_RECORD = 2 * 1024 * 1024
MAX_BACKUP = 25 * 1024 * 1024
FORMAT = "opensportsense-workspace"

class Invalid(ValueError):
    pass

class Conflict(ValueError):
    pass

def dump(value):
    return json.dumps(value, ensure_ascii=True, allow_nan=False, separators=(",", ":"))

def wire_size(value):
    # Count UTF-8, with any unpaired UTF-16 surrogate escaped as in JSON.stringify.
    raw = json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    return len(raw.encode("utf-8", "backslashreplace"))

def identifier(value):
    if not isinstance(value, str) or not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}", value):
        raise Invalid("Invalid identifier")
    return value

def record_type(value):
    if not isinstance(value, str) or value not in TYPES:
        raise Invalid("Unsupported record type")
    return value

def timestamp(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z", value):
        raise Invalid("Invalid UTC timestamp")
    try:
        dt.datetime.fromisoformat(value[:-1] + "+00:00")
    except ValueError as exc:
        # JS Date supports year zero, which datetime does not. Validate using
        # the equivalent leap year 2000.
        if value.startswith("0000"):
            timestamp("2000" + value[4:])
        else:
            raise Invalid("Invalid UTC timestamp") from exc
    return value

def now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")

def check_json(value, depth=0):
    if depth > 40:
        raise Invalid("JSON nesting limit exceeded")
    if value is None or type(value) in (str, bool):
        return
    if type(value) in (int, float):
        try:
            if math.isfinite(value):
                # Reject integers that cannot round-trip through JS Number.
                if isinstance(value, int) and int(float(value)) != value:
                    raise Invalid("Integer cannot round-trip through JavaScript")
                return
        except OverflowError:
            pass
    elif isinstance(value, list):
        for item in value:
            check_json(item, depth + 1)
        return
    elif isinstance(value, dict):
        for key, item in value.items():
            if key in ("__proto__", "prototype", "constructor"):
                raise Invalid("Unsafe JSON key")
            check_json(item, depth + 1)
        return
    raise Invalid("Data must contain only finite JSON values")

def validate(record):
    if not isinstance(record, dict) or type(record.get("schemaVersion")) not in (int, float) or record["schemaVersion"] != 1:
        raise Invalid("Unsupported schema")
    try:
        kind = record_type(record["type"])
        app = record["appId"]
        profile = record["profileId"]
        if kind == "profile":
            if app is not None or profile is not None:
                raise Invalid("Profiles are workspace-wide")
        else:
            identifier(app)
            if profile is not None:
                identifier(profile)
        data = record["data"]
        if not isinstance(data, dict):
            raise Invalid("Record data must be an object")
        check_json(data)
        result = dict(schemaVersion=1, type=kind, id=identifier(record["id"]),
                      appId=app, profileId=profile,
                      createdAt=timestamp(record["createdAt"]), updatedAt=timestamp(record["updatedAt"]),
                      data=data)
    except KeyError as exc:
        raise Invalid("Missing record field") from exc
    if result["createdAt"] > result["updatedAt"]:
        raise Invalid("updatedAt is before createdAt")
    if wire_size(result) > MAX_RECORD:
        raise Invalid("Record exceeds 2 MiB")
    return result

def validate_backup(value):
    if (not isinstance(value, dict) or value.get("format") != FORMAT
            or type(value.get("schemaVersion")) not in (int, float) or value["schemaVersion"] != 1
            or not isinstance(value.get("records"), list)):
        raise Invalid("Unsupported backup format")
    timestamp(value.get("exportedAt"))
    if wire_size(value) > MAX_BACKUP:
        raise Invalid("Backup exceeds 25 MiB")
    records = [validate(r) for r in value["records"]]
    keys = {(r["type"], r["id"]) for r in records}
    if len(keys) != len(records):
        raise Invalid("Backup contains duplicate record IDs")
    return records

def equivalent(a, b):
    # JSON booleans are distinct from numbers, but 1 and 1.0 are the same.
    if type(a) is bool or type(b) is bool:
        return type(a) is type(b) and a == b
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(equivalent(a[k], b[k]) for k in a)
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(equivalent(x,y) for x,y in zip(a,b))
    return a == b
