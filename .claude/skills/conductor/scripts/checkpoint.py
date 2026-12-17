"""Bounded Conductor reads and verified single-file rotations. Python 3.10+."""
import hashlib
import os
from pathlib import Path
import re
import sys
from datetime import datetime, timezone

OWNER, STATE = "OWNER.md", "STATE.md"
LIMIT = {OWNER: 4096, STATE: 8192}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def current(path, limit=None):
    require(not path.is_symlink(), f"linked file: {path}")
    try:
        with path.open("rb") as stream:
            data = stream.read(limit + 1 if limit else -1)
    except FileNotFoundError:
        return None
    require(not limit or len(data) <= limit, f"oversize: {path}")
    return data


def header(data):
    first, _, body = data.decode("utf-8-sig").partition("\n")
    fields = first.split()
    require(len(fields) == 4 and fields[0] in
            ("active", "paused", "stopped", "revoked", "done") and body.strip(),
            "invalid OWNER.md")
    return fields


def seal(owner, body):
    return f"<!-- {sha(owner)} {sha(body)} -->\n".encode() + body


def read(root, run, lead, uuid):
    pending = root / ".checkpoint"
    require(not pending.exists(), "writer active or interrupted")
    owner = current(root / OWNER, LIMIT[OWNER])
    require(owner, "missing OWNER.md")
    status, *identity = header(owner)
    require(identity == [run, lead, uuid], "run, lead or creation UUID mismatch")
    print(OWNER, sha(owner), owner.decode("utf-8-sig"), sep="\n")
    require(status == "active", f"run is {status}")
    state = current(root / STATE, LIMIT[STATE])
    require(state, "missing STATE.md")
    body = state.partition(b"\n")[2]
    require(body.strip() and state == seal(owner, body), "stale or damaged STATE.md")
    require(owner == current(root / OWNER, LIMIT[OWNER]) and
            state == current(root / STATE, LIMIT[STATE]) and not pending.exists(),
            "checkpoint changed during read")
    print(STATE, sha(state), body.decode("utf-8-sig"), sep="\n")


def write_new(path, data):
    with path.open("xb") as stream:
        stream.write(data)
        stream.flush()
        os.fsync(stream.fileno())
    require(current(path) == data, f"verification failed: {path}")


def save(root, name, expected, authority, draft):
    require(re.fullmatch(r"[A-Za-z0-9_-]+\.md", name) and
            (name in LIMIT or name.upper() not in ("OWNER.MD", "STATE.MD")),
            "use a canonical top-level Markdown filename")
    target, pending = root / name, root / ".checkpoint"
    require(not pending.exists(), "writer active or interrupted")
    owner = current(root / OWNER, None if name == OWNER else LIMIT[OWNER])
    old = owner if name == OWNER else current(target)
    require((sha(owner) if owner is not None else "-") == authority.lower(),
            "authority changed")
    require((sha(old) if old is not None else "-") == expected.lower(),
            "target changed")
    limit = LIMIT.get(name, 8192)
    data = current(Path(draft), limit)
    require(data and data.decode("utf-8-sig").strip(), "empty draft")
    if name == OWNER:
        header(data)
    else:
        require(owner, "missing OWNER.md")
        header(owner)
        if name == STATE:
            require(not data.startswith(b"<!-- "), "supply the handoff body only")
            data = seal(owner, data)
    require(len(data) <= limit, "oversize checkpoint")
    if old == data:
        print(name, sha(data), "unchanged")
        return

    # The exclusive staging file also flags an interrupted rotation.
    write_new(pending, data)
    if old is not None:
        archive = root / "archive"
        archive.mkdir(exist_ok=True)
        require(archive.resolve() == archive, "linked archive directory")
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
        backup = archive / f"{stamp}-{sha(old)}-{name}"
        write_new(backup, old)
        print("archived", backup)
    require(current(root / OWNER) == owner and current(target) == old,
            "authority or target changed during rotation")
    os.replace(pending, target)
    require(current(target) == data, "read-back failed")
    print(name, sha(data))


if __name__ == "__main__":
    try:
        if len(sys.argv) == 6 and sys.argv[1] == "read":
            read(Path(sys.argv[2]).resolve(), *sys.argv[3:])
        elif len(sys.argv) == 7 and sys.argv[1] == "save":
            save(Path(sys.argv[2]).resolve(), *sys.argv[3:])
        else:
            sys.exit("read DIR RUN LEAD UUID | save DIR NAME OLD_SHA OWNER_SHA DRAFT")
    except (OSError, ValueError) as error:
        sys.exit(f"HOLD: {error}")
