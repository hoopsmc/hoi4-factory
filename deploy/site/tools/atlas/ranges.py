"""The ranges, hills, forests and deserts which carry a name, as lines in map coordinates. Every position comes from the
game's mountain ground and from the realm which the public wiki places in it. A name is written only if a public wiki
entry uses it; a great range without a public name is drawn without one."""
GREAT, MID, HILLS = 'great', 'mid', 'hills'
#        name, rank, height of a middling peak, line
RANGES = [
    ('Cold Mountains', GREAT, 31, [(538, 208), (592, 198), (662, 222), (732, 234), (800, 238), (862, 226), (928, 196)]),
    ('Icy Mountains', GREAT, 27, [(94, 160), (130, 198), (170, 224), (206, 258), (230, 296), (264, 328)]),
    ('Coldor Mountains', GREAT, 24, [(292, 374), (338, 350), (386, 330), (436, 326), (482, 322)]),
    ('Smoking Teeth', GREAT, 30, [(2040, 1218), (2100, 1188), (2150, 1150), (2225, 1188), (2300, 1180), (2350, 1130), (2396, 1104), (2465, 1122), (2540, 1100)]),
    (None, GREAT, 29, [(2108, 862), (2062, 922), (1990, 975), (1968, 1040), (2010, 1102), (2078, 1100)]),
    (None, GREAT, 25, [(2108, 862), (2150, 915), (2188, 975), (2196, 1040), (2160, 1090)]),
    ('Melty Mountains', MID, 20, [(2462, 800), (2442, 850), (2432, 900), (2412, 955)]),
    ('Drak Mountains', MID, 15, [(2420, 950), (2428, 985), (2420, 1018)]),
    ('Neridor Mountains', MID, 16, [(512, 326), (554, 310), (602, 306)]),
    ('Nivaros Heights', MID, 19, [(186, 76), (232, 92), (276, 118), (312, 146)]),
    (None, MID, 17, [(322, 92), (352, 112), (378, 132)]),
    ('Loron Mountains', MID, 13, [(1464, 400), (1488, 428), (1496, 458)]),
    ('Goldoroth Mountains', MID, 14, [(1228, 524), (1214, 560), (1222, 602), (1248, 634)]),
    ('Herrodon Mountains', MID, 13, [(1688, 470), (1718, 496), (1752, 522)]),
    ('Magic Mountains', MID, 12, [(1796, 500), (1790, 560), (1772, 622), (1750, 682)]),
    ('Nan Mountains', MID, 14, [(1650, 1000), (1700, 1022), (1748, 1030)]),
    ('Boldor Mountains', MID, 11, [(512, 622), (530, 611), (548, 610)]),
    ('Dusty Mountains', MID, 14, [(448, 644), (478, 628), (510, 634)]),
    ('Sun Mountains', MID, 15, [(232, 1232), (270, 1218), (312, 1224)]),
    ('Zilin Hills', HILLS, 8, [(1740, 892), (1770, 902), (1796, 920)]),
]
PASSES = [('The Kingson Pass Wood', 'Kingson Pass'), ('The Tolling Pass', 'The Tolling Pass')]
# woods and deserts whose names are written on them: name, line
GROUND = [
    ('Magical Forest', 'wood', [(1818, 640), (1846, 704), (1858, 778)]),
    ('Sun Desert', 'desert', [(1730, 1128), (1790, 1112), (1852, 1122)]),
]
