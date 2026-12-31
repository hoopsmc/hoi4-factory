"""Responsive routes, branches and time lines built with the blog's Drawing kit.

A node is (colour, title, explanation). In an overview the group name before
the dot is also the name of the closer drawing in the text.
"""
from pathlib import Path
from kit import Drawing, KINDS, SOFT

measure = Drawing.size


def wrap(text, width, size):
    lines = []
    for line in text.splitlines():
        current = ""
        for word in line.split():
            longer = (current + " " + word).strip()
            if current and measure(longer, size)[0] > width:
                lines.append(current)
                current = word
            else:
                current = longer
        if current:
            lines.append(current)
    return "\n".join(lines)


class Sheet(Drawing):
    def __init__(self, source, phone=False, overview=False):
        self.phone = phone
        width = 370 if phone else (1140 if overview else 920)
        super().__init__(Path(source).stem + ("-phone" if phone else ""), width)
        self.title_size = 18 if phone else 21
        self.note_size = 16 if phone else 18
        self.y = 0

    def label(self, title, symbol=None):
        x = 0
        if symbol:
            getattr(self, symbol)(1, self.y + 1, 26 if self.phone else 30)
            x = 44 if self.phone else 52
        z = 21 if self.phone else 25
        title = wrap(title, self.width - x - 8, z)
        _, height = self.text(x, self.y, title, z, "#d0d9fc")
        self.y += max(30, height) + 13

    def prepare(self, node, width):
        kind, title, *rest = node
        body = rest[0] if rest else ""
        z, b = self.title_size, self.note_size
        title = wrap(title, width - 21, z)
        body = wrap(body, width - 21, b)
        h = measure(title, z)[1] + (6 + measure(body, b)[1] if body else 0)
        return (title, body, kind, z, b), round(h + 26)

    def row(self, keys, nodes, gap=36, reverse=False, across=False, margin=0):
        width = (self.width - 2 * margin - (len(nodes) - 1) * gap) / len(nodes)
        boxes = [self.prepare(n, width) for n in nodes]
        height = max(h for _, h in boxes)
        for i, (key, (args, _)) in enumerate(zip(keys, boxes)):
            col = len(nodes) - 1 - i if reverse else i
            self.box(key, margin + col * (width + gap), self.y, width, height, *args)
            if i and across:
                self.arrow(keys[i - 1], key)
        self.y += height

    def join(self, start, end, kind=None):
        """Join rows. A fork shares a stem. Separate tracks stay separate."""
        if len(start) == len(end):
            for a, b in zip(start, end):
                self.arrow(a, b, kind=kind, sides=("bottom", "top"))
            return
        if min(len(start), len(end)) != 1:
            raise ValueError("join a fork through one node")
        ends = [self._between(a, b, ("bottom", "top")) for a in start for b in end]
        # Two arrowheads at the same port would cross. Spread them along
        # the receiving edge and keep the angle steep enough to see the tip.
        for i, (a, b) in enumerate(ends):
            edge = start[0] if len(start) == 1 else end[0]
            x, _, w, _ = self.spots[edge]
            port = x + w * (i + 1) / (len(ends) + 1)
            if len(start) == 1:
                a = (port, a[1])
            else:
                b = (port, b[1])
            self.arrow([a, b], kind=kind)

    def fork(self, name, nodes, reverse):
        """One input, two independent paths and their common destination."""
        first, upper, lower, last = nodes
        assert len(upper) == len(lower)
        start, end = name + ".in", name + ".out"
        keys = [[f"{name}.{track}{i}" for i in range(len(upper))] for track in "ab"]
        if self.phone:
            self.row([start], [first])
            before = [start]
            for i, pair in enumerate(zip(upper, lower)):
                self.y += 39
                current = [track[i] for track in keys]
                self.row(current, pair, gap=20)
                self.join(before, current)
                before = current
            self.y += 39
            self.row([end], [last])
            self.join(before, [end])
        else:
            gap = 48
            count = len(upper) + 2
            w = (self.width - (count - 1) * gap) / count
            ports = [self.prepare(n, w) for n in (first, last)]
            rows = [[self.prepare(n, w) for n in ns] for ns in (upper, lower)]
            h = max(h for row in rows for _, h in row)
            center = self.y + h + 13
            def put(key, col, cy, height, args):
                col = count - 1 - col if reverse else col
                self.box(key, col * (w + gap), cy - height / 2, w, height, *args)
            put(start, 0, center, ports[0][1], ports[0][0])
            for j, row in enumerate(rows):
                for i, (args, _) in enumerate(row):
                    put(keys[j][i], i + 1, self.y + h / 2 + j * (h + 26), h, args)
            put(end, count - 1, center, ports[1][1], ports[1][0])
            for j, track in enumerate(keys):
                for a, b in zip([start] + track, track + [end]):
                    p, q = self._between(a, b, ("left", "right") if reverse else ("right", "left"))
                    if a == start:
                        p = (p[0], p[1] + (j - .5) * 32)
                    if b == end:
                        q = (q[0], q[1] + (j - .5) * 32)
                    self.arrow([p, q])
            self.y += h * 2 + 26
        return start, end

    def routes(self, groups, *, destinations=None, linked=True, apart=()):
        """A continuous route folds at the edges. On phones each row has two stops.

        linked=False numbers the groups without arrows between them, all read left to right.
        apart names the groups whose boxes stand side by side without an arrow."""
        previous, reverse = None, False
        for number, (name, title, symbol, nodes) in enumerate(groups, 1):
            # Leave a gutter for the turn between two groups.
            if previous:
                self.y += 25
            x = 0
            limit = self.width - (85 if previous and reverse and linked else 0)
            z = 20 if self.phone else 25
            head = wrap(f"{number}   {title}", limit - 55, z)
            h = max(29, measure(head, z)[1])
            if previous and not reverse and linked:
                x = 75 if self.phone else 115
                head = wrap(f"{number}   {title}", self.width - x - 50, z)
                h = max(29, measure(head, z)[1])
            getattr(self, symbol)(x + 2, self.y + (h - 25) / 2, 25)
            self.text(x + 43, self.y, head, z, "#d4ddff")
            self.y += h + 14
            if isinstance(nodes[1], list):
                start, end = self.fork(name, nodes, reverse)
                if previous and linked:
                    (_, y1), (_, y2) = self._between(previous, start, ("bottom", "top"))
                    turn = self.width - 37 if reverse else 37
                    self.arrow([(turn, y1), (turn, y2)], kind="file")
                previous, reverse = end, not reverse
                continue
            count = 2 if self.phone else (len(nodes) if len(nodes) <= 5 else len(nodes) // 2)
            for i in range(0, len(nodes), count):
                chunk = nodes[i:i + count]
                if i:
                    self.y += 34 if self.phone else 40
                keys = [f"{name}.{j}" for j in range(i, i + len(chunk))]
                self.row(keys, chunk, 32 if self.phone else 37, reverse and linked, name not in apart)
                if previous and (linked or i):
                    (x1, y1), (x2, y2) = self._between(previous, keys[0], ("bottom", "top"))
                    if not i:
                        # Both ports sit near the outside edge, clear of the group heading.
                        x1 = x2 = self.width - 37 if reverse else 37
                    self.arrow([(x1, y1), (x2, y2)], kind="file")
                previous, reverse = keys[-1], not reverse
        # A branch may belong to another section than the rest of the group.
        # Keep its original key after the prefix so both layouts agree.
        if destinations:
            unknown = destinations.keys() - self.spots.keys()
            if unknown:
                raise ValueError(f"Unknown route keys: {sorted(unknown)}")
            self.spots = {f"{destinations[k]}.{k}" if k in destinations else k: v
                          for k, v in self.spots.items()}
        self.save()

    def flow(self, title, rows, *, loop=None, symbol="robot"):
        """Rows are stages. The split into columns lasts until a single result joins them."""
        self.label(title, symbol)
        before = []
        for i, row in enumerate(rows):
            if isinstance(row, tuple):
                row = [row]
            keys = [f"r{i}c{j}" for j in range(len(row))]
            if before:
                self.y += 43 if len(before) != len(row) else 35
            margin = (15 if self.phone else 40) if loop else 0
            if len(row) == 1 and not self.phone:
                margin = 164
            self.row(keys, row, gap=20 if self.phone else 35, margin=margin)
            if before:
                self.join(before, keys)
            before = keys
        if loop:
            start, end = loop
            sx, sy, sw, sh = self.spots[start]
            ex, ey, ew, eh = self.spots[end]
            edge = self.width + 3
            self.arrow([(sx + sw + 4, sy + sh / 2), (edge, sy + sh / 2),
                        (edge, ey + eh / 2), (ex + ew + 4, ey + eh / 2)], kind="bad", dash=True)
            self.e[-1]["roundness"] = None
        self.save()

    def tracks(self, title, rows, symbol="page"):
        """Independent cases. Each row reads left to right, each phone case reads down."""
        self.label(title, symbol)
        for i, (caption, nodes) in enumerate(rows):
            if i:
                self.y += 24
            if caption:
                size = 17 if self.phone else 20
                _, h = self.text(0, self.y, wrap(caption, self.width - 8, size), size, SOFT)
                self.y += h + 12
            keys = [f"t{i}c{j}" for j in range(len(nodes))]
            if self.phone:
                for j, node in enumerate(nodes):
                    if j:
                        self.y += 31
                    self.row([keys[j]], [node], margin=6)
                    if j:
                        self.arrow(keys[j - 1], keys[j])
            else:
                self.row(keys, nodes, across=True)
        self.save()

    def sequence(self, title, actors, messages):
        """Actor columns with labelled messages. On a phone the message spans the sheet."""
        self.label(title, "screen")
        if self.phone:
            self.title_size = 16
        self.row([f"actor{i}" for i in range(len(actors))], actors, gap=13 if self.phone else 32)
        centers = [x + w / 2 for x, _, w, _ in self.spots.values()]
        top, rows = self.y + 5, []
        for a, b, message, kind in messages:
            z = self.note_size
            x, right = sorted((centers[a], centers[b]))
            width = self.width - 22 if self.phone else right - x - 26
            words = wrap(message, width, z)
            w, h = measure(words, z)
            self.y += 20
            rows.append((a, b, words, kind, self.y, w, h))
            self.y += h + 15
        for x in centers:
            self.line([(x, top), (x, self.y + 17)], "#647299", 1.5)
            self.e[-1]["strokeStyle"] = "dashed"
        for a, b, words, kind, y, w, h in rows:
            mid = self.width / 2 if self.phone else (centers[a] + centers[b]) / 2
            self.add(type="rectangle", x=mid-w/2-5, y=y-4, width=w+10, height=h+8,
                     strokeColor="transparent", backgroundColor="#0c1124", roughness=0)
            self.text(mid, y, words, self.note_size, KINDS[kind][0], "center")
            self.arrow([(centers[a], y + h + 11), (centers[b], y + h + 11)], kind=kind)
        self.save()


def draw(source, method, *args, **kwargs):
    for phone in (False, True):
        sheet = Sheet(source, phone, method == "routes")
        getattr(sheet, method)(*args, **kwargs)
