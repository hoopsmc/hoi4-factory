from kit import Drawing


def build(phone):
    d = Drawing("gate-phone" if phone else "gate", 370 if phone else 920)
    if phone:
        x, w, ex, ew, z = 6, 206, 236, 128, 16
    else:
        x, w, ex, ew, z = 80, 410, 610, 260, 19
    head = "When the agent tries to end its turn"
    if phone:
        d.head(0, 0, "When the agent tries\nto end its turn", 20)
        y = 66
    else:
        d.head(0, 0, head, 25)
        y = 52
    h = 78 if phone else 74
    gap = 30
    steps = [
        ("s", "agent", "Stop hook runs", "check.py gate --hook stop", None),
        ("a", "tool", "Read the last answer", "a question the kit never asks,\nor unchecked work called ready?", ("Block once", "rewrite it")),
        ("l", "file", "Is there a ledger?", "docs/mod/ledger.json", ("No ledger", "stop")),
        ("w", "you", "Waiting for you?", "gate --wait recorded it", ("You were asked", "stop")),
        ("e", "tool", "Evaluate the plan", "features, locked lines, faults,\nchecks, game test, stamp", ("No problem", "stop")),
        ("h", "agent", "Helpers still working?", "their files are theirs", ("One reminder", "then rest")),
        ("c", "tool", "Cap reached?", "3 blocks without a change\nor 30 in the session", ("Stop, and", "say what is open")),
        ("b", "bad", "Block the stop", "list the problems\nand name the next feature", None),
    ]
    prev = None
    for key, kind, title, body, exit_ in steps:
        if phone:
            body = body.replace("check.py gate --hook stop", "check.py gate").replace("a question the kit never asks,\nor unchecked work called ready?", "a forbidden\nquestion, or an\nunchecked claim?").replace("features, locked lines, faults,\nchecks, game test, stamp", "features, locked lines,\nfaults, checks,\ngame test, stamp").replace("docs/mod/ledger.json", "docs/mod/\nledger.json").replace("3 blocks without a change\nor 30 in the session", "3 idle blocks\nor 30 in all").replace("list the problems\nand name the next feature", "list problems,\nname next feature")
        lines = body.count("\n") + 1
        hh = h + max(0, lines - 1) * (z - 1)
        d.box(key, x, y, w, hh, title, body, kind, z=z, bz=15 if phone else 17)
        if prev:
            d.arrow(prev, key, sides=("bottom", "top"))
        if exit_:
            a, b = exit_
            if phone:
                a = {"You were asked": "Asked", "Stop, and": "Stop, say"}.get(a, a)
                b = {"say what is open": "what's open"}.get(b, b)
            d.box(key + "x", ex, y + (hh - h) / 2, ew, h, a, b, "game", z=z, bz=15 if phone else 17)
            d.arrow(key, key + "x", sides=("right", "left"))
        prev = key
        y += hh + gap
    d.save()


build(False)
build(True)
