from kit import Drawing, INK, SOFT, KINDS

# This is the order in map/railways.txt, drawn from the outer end of the road.
road = [8640, 8726, 8875, 8691, 8965, 8959, 9089, 9270, 9404, 9514, 9638]
green, red, gold = (KINDS[k][0] for k in ("game", "bad", "you"))


def draw(phone):
    d = Drawing("pass-phone" if phone else "pass", 370 if phone else 1000)
    width = 366 if phone else 996
    z = 18 if phone else 22
    r = 9 if phone else 12
    # The ridge is broken only at the two gold dots.
    if phone:
        pts = [(47, 64), (47, 136), (47, 236), (47, 308), (82, 365),
               (145, 395), (209, 396), (273, 365), (312, 319), (312, 278), (312, 234)]
        outside = (312, 64)
        seam, left, right = 189, 87, 278
        d.text(4, 0, "Outside Hirolon", z, SOFT)
        d.text(180, 277, "Inside the\nbasin", 22, SOFT, "center")
        d.text(180, 110, "One way in", 19, gold, "center")
        d.text(180, 427, "The road through the mountains", 18, green, "center")
    else:
        pts = [(40, 100), (162, 100), (162, 258), (250, 319), (345, 343),
               (445, 350), (545, 350), (645, 343), (740, 319), (829, 258), (952, 258)]
        outside = (952, 100)
        seam, left, right = 198, 211, 900
        d.text(0, 0, "Outside Hirolon", 24, SOFT)
        d.text(494, 244, "Inside the basin", 24, SOFT, "center")
        d.text(205, 86, "One way in", z, gold)
        d.text(494, 386, "The road through the mountains", z, green, "center")
    span = 5 if phone else 9
    dx = (right - left) / span
    for i in range(span):
        x = left + i * dx
        h = (23 if phone else 42) + (i % 3) * (4 if phone else 8)
        d.line([(x, seam), (x + dx * .49, seam - h), (x + dx, seam)], SOFT, 2.2)
        d.line([(x + dx * .48, seam - h), (x + dx * .56, seam - h * .38)], SOFT, 1.5)
    d.line(pts, green, 4)
    if phone:
        # The closed border lies above the ridge.
        d.line([outside, (312, 225)], red, 2)
        x, y = 312, 149
        d.text(279, 57, "9589", z, INK, "right")
        d.text(279, 224, "9638", z, INK, "right")
        for (u, v), label in zip(pts[:3], road):
            d.text(u + 23, v - 10, str(label), z, gold if label != 8640 else INK)
    else:
        d.line([outside, pts[-1]], red, 2)
        x, y = 952, 179
        for (u, v), label in zip(pts[:3] + [outside, pts[-1]], road[:3] + [9589, 9638]):
            d.text(u - (64 if label == 8875 else 0), v + (23 if label == 9638 else -11 if label == 8875 else -50), str(label), z, gold if label in (8726, 8875) else INK, "center")
        d.text(904, 83, "Shortcut closed", 21, red, "right")
    for a, b in ((-13, 13), (13, -13)):
        d.line([(x - 13, y + a), (x + 13, y + b)], red, 4)
    for i, (x, y) in enumerate(pts + [outside]):
        c = gold if i in (1, 2) else green if i < len(pts) else red
        d.oval(x - r, y - r, r * 2, r * 2, c, "#0c1124", 3)
    d.save()


draw(False)
draw(True)
