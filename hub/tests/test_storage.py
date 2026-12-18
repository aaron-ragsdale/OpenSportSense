import json
import tempfile
import threading
import unittest
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from pathlib import Path
from server.main import make_server
from server.storage.sqlite import Storage
from server.storage.schema import Conflict, Invalid

DATE = "2026-12-18T12:00:00.000Z"
TOKEN = "test-only-token-at-least-24-characters"

def session(key="trial-1",score=5):
    return dict(schemaVersion=1,type="session",id=key,appId="reaction-time-cv",profileId=None,
                createdAt=DATE,updatedAt=DATE,data={"hits":score,"reactionMs":420})

def backup(*records):
    return dict(format="opensportsense-workspace",schemaVersion=1,exportedAt=DATE,records=list(records))

class StorageTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = Path(self.temp.name)/"test.sqlite"
        self.db = Storage(self.path)

    def tearDown(self):
        self.temp.cleanup()

    def test_persistence_and_filter(self):
        self.db.write(session())
        reopened = Storage(self.path)
        self.assertEqual(reopened.get("session","trial-1"),session())
        self.assertEqual(reopened.list(app="reaction-time-cv"),[session()])
        self.assertEqual(reopened.list(app="speed-gates"),[])
        reopened.remove("session","trial-1")
        self.assertIsNone(self.db.get("session","trial-1"))

    def test_immutable_session(self):
        self.db.write(session())
        with self.assertRaises(Conflict):
            self.db.write(session(score=7))
        self.assertEqual(self.db.get("session","trial-1"),session())

    def test_backup_merge_and_duplicate(self):
        self.db.write(session())
        result = self.db.merge(backup(session(),session("trial-2")))
        self.assertEqual(result,dict(imported=1,duplicates=1,conflicts=[]))
        conflict = self.db.merge(backup(session(score=11)))
        self.assertEqual(conflict,dict(imported=0,duplicates=0,conflicts=[dict(type="session",id="trial-1")]))
        self.assertEqual(len(self.db.export()["records"]),2)

    def test_invalid_backup_atomic(self):
        bad = session("trial-2")
        bad["data"] = {"constructor": 0}
        with self.assertRaises(Invalid):
            self.db.merge(backup(session(),bad))
        self.assertEqual(self.db.list(),[])
        with self.assertRaises(Invalid):
            self.db.merge(backup(session(),session()))
        self.assertEqual(self.db.list(),[])

    def test_mutable_project(self):
        r = dict(session(),type="project")
        self.db.write(r)
        updated = dict(r,createdAt="2026-12-18T13:00:00.000Z",updatedAt="2026-12-18T14:00:00.000Z",data={"x":1})
        saved = self.db.write(updated)
        self.assertEqual(saved["createdAt"],DATE)
        with self.assertRaises(Conflict):
            self.db.write(dict(updated,appId="other"))

    def test_sdk_json_semantics(self):
        self.db.write(session(score=1))
        self.assertEqual(self.db.merge(backup(session(score=1.0)))["duplicates"],1)
        self.assertEqual(len(self.db.merge(backup(session(score=True)))["conflicts"]),1)

    def test_http(self):
        server = make_server(self.db,TOKEN,0)
        thread = threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        root = "http://127.0.0.1:"+str(server.server_address[1])+"/api/v1"
        def call(path,method="GET",body=None,auth=True,origin=None):
            headers = {"Authorization":"Bearer "+TOKEN} if auth else {}
            if origin:
                headers["Origin"]=origin
            if body is not None:
                headers["Content-Type"]="application/json"
            req = Request(root+path,data=None if body is None else json.dumps(body).encode(),headers=headers,method=method)
            try:
                with urlopen(req,timeout=5) as response:
                    return response.status,json.load(response)
            except HTTPError as exc:
                return exc.code,json.load(exc)
        try:
            self.assertEqual(call("/health",auth=False)[0],200)
            self.assertEqual(call("/records",auth=False)[0],401)
            self.assertEqual(call("/records",origin="https://example.com")[0],403)
            self.assertEqual(call("/records","POST",{"record":session()})[0],200)
            self.assertEqual(call("/records","POST",{"record":session()})[0],409)
            self.assertEqual(call("/records/session/trial-1")[1],session())
            self.assertEqual(call("/backup")[1]["records"],[session()])
            self.assertEqual(call("/backup","POST",backup(session("trial-2")))[1]["imported"],1)
            self.assertEqual(call("/records/session/trial-1","DELETE")[0],200)
            self.assertEqual(call("/records/session/trial-1")[0],404)
        finally:
            server.shutdown()
            server.server_close()
            thread.join()

if __name__ == "__main__":
    unittest.main()
