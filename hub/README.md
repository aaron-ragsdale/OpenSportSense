# OpenSportSense Hub

Local-first infrastructure for OpenSportSense. The Hub is a local server that can
eventually host apps, bridge hardware devices, and keep shared workspace history.
It can run on a Raspberry Pi or another Linux/macOS/Windows machine with Python.

## v0.1: local storage prototype

This first increment implements a SQLite data store and authenticated HTTP API.
It uses the [OpenSportSense SDK](https://github.com/aaron-ragsdale/OpenSportSense-SDK)
v1 record and portable backup envelope, so existing browser workspace backups can
be imported without inventing a new storage schema.

- Store sessions, profiles, projects and settings.
- Filter history by record type, app or profile.
- Persist data through a restart.
- Export/import a portable JSON backup; imports are atomic and retain local
  records when IDs conflict.
- No cloud account, internet connection, database server, or external Python
  package required.

## First Raspberry Pi test

Use Python 3.9+ and run these commands from the `hub/` directory of the OpenSportSense repository (`cd hub` after cloning):

```sh
python3 -m unittest discover -s tests -v
export OSS_HUB_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')"
python3 -m server.main --db data/workspace.sqlite3
```

In a second terminal, use the token from the first terminal (keep it private;
do not commit or paste it into public web apps). For example, set
`OSS_HUB_TOKEN` to the same value and run:

```sh
curl http://127.0.0.1:8765/api/v1/health
curl -H "Authorization: Bearer $OSS_HUB_TOKEN" http://127.0.0.1:8765/api/v1/records
```

To import an SDK workspace backup:

```sh
curl -H "Authorization: Bearer $OSS_HUB_TOKEN" \
  -H "Content-Type: application/json" \
  --data-binary @workspace.oss.json \
  http://127.0.0.1:8765/api/v1/backup
```

To export the shared workspace:

```sh
curl --fail -H "Authorization: Bearer $OSS_HUB_TOKEN" \
  http://127.0.0.1:8765/api/v1/backup -o hub-workspace.oss.json
```

Stop and restart the server, using the same database path, to confirm persistence.
Backups contain the workspace data, so keep them private.

## API v1

Except for health, all endpoints require `Authorization: Bearer <token>`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/v1/health | Minimal server status |
| GET | /api/v1/records | List records; optional type, appId, profileId |
| POST | /api/v1/records | Write a record; JSON body with record and optional createOnly |
| GET | /api/v1/records/{type}/{id} | Fetch a single record |
| DELETE | /api/v1/records/{type}/{id} | Delete a single record, no cascading |
| GET | /api/v1/backup | Export SDK-compatible JSON |
| POST | /api/v1/backup | Validate and merge an SDK backup |

Conflicting creates or changes to existing record ownership return HTTP 409.
Sessions are create-only. Profiles, projects and settings can be updated.
Existing creation timestamps and app/profile association are preserved.
Backup imports report imported, duplicates and conflicts. Invalid imports
are rejected before mutation. Backups are capped at 25 MiB to match the SDK;
records are limited to 2 MiB. Large recordings should use a future media
store and references rather than embedded JSON. Large workspaces will need
a larger/streamed backup mechanism; this endpoint reports an error rather
than silently truncating them.

## Repository layout

```text
server/
  main.py            Development HTTP API
  storage/
    schema.py        SDK-compatible validation
    sqlite.py        Durable SQLite storage and backup merge
tests/
  test_storage.py    Local storage and HTTP tests
data/               Runtime database (not tracked by Git)
```

## Deployment and roadmap

This is a single trusted workspace **development prototype**. It listens on
127.0.0.1 only. It is not ready to expose on a school network. The token is
not a per-user identity or an authorization system. There is no TLS, database
encryption, cloud sync, automatic backup, or multi-tenant isolation yet.
Use synthetic records while testing. Do not point public GitHub Pages apps
at this prototype; cross-origin access is deliberately disabled.

Next steps:

1. Serve a local dashboard and app assets from the Hub.
2. Add a Hub storage adapter to the SDK, preserving browser-only mode.
3. Test the complete flow on a Raspberry Pi with ReactionTimeCV.
4. Add an explicit LAN deployment configuration with HTTPS, access controls,
   workspace isolation, backup/recovery and network tests.
5. Add device-specific BLE/Wi-Fi bridges, starting with a known working device.
6. Consider optional cloud sync only after local workflows are stable.

The Pi can store results produced by clients without running their computer
vision models. Browser inference, device firmware, Hub storage and eventual
cloud synchronization are separate responsibilities.
