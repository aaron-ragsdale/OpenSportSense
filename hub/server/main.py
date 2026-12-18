"""Loopback-only development HTTP API for the OpenSportSense Hub."""
import argparse
import hmac
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit
from .storage.schema import Conflict, Invalid, MAX_BACKUP, MAX_RECORD
from .storage.sqlite import Storage

PREFIX = "/api/v1"

class APIError(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message

def reject_constant(value):
    raise Invalid("Non-finite number")

def json_pairs(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise Invalid("Duplicate JSON key")
        result[key] = value
    return result

def make_server(storage, token, port=8765):
    if not isinstance(token, str) or len(token) < 24 or not token.isascii():
        raise ValueError("Set a random ASCII OSS_HUB_TOKEN of at least 24 characters")

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            # Do not log paths containing profile IDs or other identifiers.
            pass

        def reply(self, status, payload):
            body = json.dumps(payload, ensure_ascii=False, allow_nan=False,
                              separators=(",", ":")).encode("utf-8", "backslashreplace")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            self.wfile.write(body)

        def read_json(self, limit):
            if self.headers.get("Transfer-Encoding"):
                raise APIError(400, "Transfer-Encoding unsupported")
            if self.headers.get_content_type() != "application/json":
                raise APIError(415, "Expected application/json")
            try:
                size = int(self.headers.get("Content-Length", ""))
            except ValueError:
                raise APIError(411, "Content-Length required")
            if size < 0 or size > limit:
                raise APIError(413, "Request too large")
            body = self.rfile.read(size)
            if len(body) != size:
                raise APIError(400, "Incomplete request")
            return json.loads(body.decode("utf-8"), parse_constant=reject_constant, object_pairs_hook=json_pairs)

        def dispatch(self):
            try:
                host = self.headers.get("Host", "")
                actual_port = self.server.server_address[1]
                if host not in {f"127.0.0.1:{actual_port}",f"localhost:{actual_port}"}:
                    raise APIError(403,"Invalid Host")
                origin = self.headers.get("Origin")
                if origin is not None and origin not in {f"http://127.0.0.1:{actual_port}",f"http://localhost:{actual_port}"}:
                    raise APIError(403,"Cross-origin access disabled")
                path = urlsplit(self.path)
                if path.path == PREFIX + "/health" and self.command == "GET":
                    self.reply(200, {"status":"ok","apiVersion":1})
                    return
                auth = self.headers.get("Authorization", "")
                if not hmac.compare_digest(auth.encode("utf-8"), ("Bearer "+token).encode("utf-8")):
                    raise APIError(401, "Authorization required")
                if path.path == PREFIX + "/records":
                    if self.command == "GET":
                        filters = parse_qs(path.query, keep_blank_values=True)
                        if any(key not in {"type","appId","profileId"} or len(values)!=1 for key,values in filters.items()):
                            raise Invalid("Invalid query filter")
                        self.reply(200, storage.list(
                            filters.get("type",[None])[0], filters.get("appId",[None])[0],
                            filters.get("profileId",[None])[0]))
                        return
                    if self.command == "POST":
                        # Request wrapper allows adapter createOnly semantics.
                        body = self.read_json(MAX_RECORD * 6 + 1024)
                        if not isinstance(body,dict) or "record" not in body or type(body.get("createOnly",False)) is not bool:
                            raise Invalid("Expected record and optional createOnly boolean")
                        self.reply(200, storage.write(body["record"],body.get("createOnly",False)))
                        return
                if path.path.startswith(PREFIX + "/records/"):
                    parts = path.path[len(PREFIX + "/records/"):].split("/")
                    if len(parts) == 2:
                        kind, key = map(unquote,parts)
                        if self.command == "GET":
                            record = storage.get(kind,key)
                            if record is None:
                                raise APIError(404,"Record not found")
                            self.reply(200,record)
                            return
                        if self.command == "DELETE":
                            storage.remove(kind,key)
                            self.reply(200,{"removed":True})
                            return
                if path.path == PREFIX + "/backup":
                    if self.command == "GET":
                        self.reply(200,storage.export())
                        return
                    if self.command == "POST":
                        self.reply(200,storage.merge(self.read_json(MAX_BACKUP)))
                        return
                raise APIError(404,"Not found")
            except APIError as exc:
                self.reply(exc.status,{"error":exc.message})
            except Conflict as exc:
                self.reply(409,{"error":str(exc)})
            except (Invalid, ValueError, RecursionError, UnicodeError):
                self.reply(400,{"error":"Invalid JSON, record, or backup"})
            except sqlite3.Error:
                self.reply(503,{"error":"Storage unavailable"})
            except (BrokenPipeError, ConnectionResetError, TimeoutError):
                pass

        do_GET = do_POST = do_DELETE = dispatch

        def setup(self):
            super().setup()
            self.connection.settimeout(15)

    return ThreadingHTTPServer(("127.0.0.1",port),Handler)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db",default="data/workspace.sqlite3")
    parser.add_argument("--port",type=int,default=8765)
    args = parser.parse_args()
    os.umask(0o077)
    storage = Storage(args.db)
    server = make_server(storage, os.environ.get("OSS_HUB_TOKEN",""),args.port)
    print(f"OpenSportSense Hub listening at http://127.0.0.1:{server.server_address[1]}",flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__ == "__main__":
    main()
