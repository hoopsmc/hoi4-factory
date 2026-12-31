from atlas import Sheet, measure

# rows: (nodes, side, linked). Nodes side by side, a side box for what goes wrong, linked=False draws no arrow into the row.
TITLE, SYMBOL, ROWS = 'Compose services and crates', 'robot', [([('tool', 'server', 'the application')], None, True), ([('file', 'db', 'PostgreSQL 17'), ('file', 'mailpit', 'development mail')], None, True), ([('tool', 'Inside the server', 'Rust crates')], None, False), ([('tool', 'accounts', 'identity, mail'), ('tool', 'tasks', 'ledger, leases')], None, False), ([('tool', 'agent', 'worker, adapters'), ('tool', 'broker', 'tool gate')], None, False), ([('tool', 'hoi4-tools', 'MCP client'), ('tool', 'engine-check', 'mod checks')], None, False), ([('tool', 'workspace', 'Git, files'), ('tool', 'intake', 'uploads')], None, False), ([('tool', 'setup-adapter', 'setup core'), ('tool', 'game-ref', 'game identity')], None, False)]

for phone in (False, True):
    d = Sheet(__file__, phone)
    d.label(TITLE, SYMBOL)
    side_w = 124 if phone else 230
    gap = 14 if phone else 30
    has_side = any(side for _, side, _ in ROWS)
    main_w = d.width - (side_w + 30 if has_side else 0)
    before = []
    for i, (nodes, side, linked) in enumerate(ROWS):
        stack = phone and len(nodes) > 2
        if before:
            d.y += 40 if linked else 18
        keys = [f"r{i}c{j}" for j in range(len(nodes))]
        top = d.y
        wide = main_w
        left = (main_w - wide) / 2
        if stack:
            for j, node in enumerate(nodes):
                d.y += 12 if j else 0
                args, h = d.prepare(node, wide)
                d.box(keys[j], left, d.y, wide, h, *args)
                d.y += h
        else:
            w = (wide - (len(nodes) - 1) * gap) / len(nodes)
            boxes = [d.prepare(n, w) for n in nodes]
            h = max(h for _, h in boxes)
            for j, (args, _) in enumerate(boxes):
                d.box(keys[j], left + j * (w + gap), top, w, h, *args)
            d.y = top + h
        if before and linked:
            a_keys, b_keys = before, (keys[:1] if stack else keys)
            if len(a_keys) == len(b_keys):
                pairs = list(zip(a_keys, b_keys))
            elif len(a_keys) == 1:
                pairs = [(a_keys[0], b) for b in b_keys]
            else:
                pairs = [(a, b_keys[0]) for a in a_keys]
            for n, (a, b) in enumerate(pairs):
                p, q = d._between(a, b, ("bottom", "top"))
                if len(a_keys) != len(b_keys):
                    share = (n + 1) / (len(pairs) + 1)
                    if len(a_keys) == 1:
                        x, _, w, _ = d.spots[a]
                        p = (x + w * share, p[1])
                    else:
                        x, _, w, _ = d.spots[b]
                        q = (x + w * share, q[1])
                d.arrow([p, q])
        if side:
            args, h = d.prepare(side, side_w)
            x, y, w, mh = d.spots[keys[-1]]
            y = y + (mh - h) / 2
            h = max(h, 0)
            d.box(f"side{i}", d.width - side_w, y, side_w, h, *args, dash=True)
            d.arrow([(x + w + 5, y + h / 2), (d.width - side_w - 5, y + h / 2)], kind=side[0], dash=True)
            d.y = max(d.y, y + h)
        before = keys[-1:] if stack else keys
    d.save()
