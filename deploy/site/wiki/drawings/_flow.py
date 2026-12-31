"""Top-to-bottom flows for wiki pictures. A wiki figure has one size for desktop and phone, so the sheet is 520 wide.

flow(name, rows): a row is a list of boxes (kind, title, line, ...), side by side. A string between rows labels the arrow.
"""
from kit import Drawing

W, GAP = 516, 14
BODY = 17


def flow(name, rows, end=()):
    """end: titles of boxes no arrow leaves."""
    d = Drawing(name, W)
    y, previous, label, n, stop = 0, [], "", 0, []
    for row in rows:
        if isinstance(row, str):
            label = row
            if len(previous) > 1 or len(rows[rows.index(row) + 1]) > 1:
                y += 26
            continue
        bw = (W - GAP * (len(row) - 1)) / len(row)
        h = max(30 + 23 * (len(box) - 2) + 20 for box in row)
        keys, quiet = [], []
        for i, (kind, title, *lines) in enumerate(row):
            key = f"b{n}"
            n += 1
            d.box(key, i * (bw + GAP), y, bw, h, title, "\n".join(lines), kind, 20, BODY)
            keys.append(key)
            if title in end:
                quiet.append(key)
        if previous:
            if len(previous) == 1 or len(keys) == 1 or len(previous) != len(keys):
                pairs = [(a, b) for a in previous for b in keys]
            else:
                pairs = list(zip(previous, keys))
            apart = bool(label) and len(pairs) > 1
            if apart:  # the label gets its own line above the arrows
                d.text(W / 2, y - 68, label, 16, "#aab4d8", "center")
            for a, b in pairs:
                if a in stop:
                    continue
                ax, ay, aw, ah = d.spots[a]
                bx, by, cw, ch = d.spots[b]
                x1 = min(max(bx + cw / 2, ax + 20), ax + aw - 20)
                x2 = min(max(x1, bx + 20), bx + cw - 20)
                d.arrow([(x1, ay + ah + (30 if apart else 4)), (x2, by - 4)])
            if label and not apart:
                d.text(W / 2 + 14, y - 34 - 10 * label.count("\n"), label, 16, "#aab4d8")
        previous, label, stop = keys, "", quiet
        y += h + 46
    d.save()
