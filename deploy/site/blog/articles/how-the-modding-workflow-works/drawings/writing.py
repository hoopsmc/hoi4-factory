from atlas import draw

draw(__file__, "flow", "From map files to two writers", [
    ("tool", "add_landmass", "hybrasil_add_landmass.json, four rivers requested"),
    [("file", "Map geometry", "provinces.bmp and definition.csv"),
     ("file", "State history", "1082-Channel Harbour.txt and its neighbours")],
    [("bad", "Six names, seven states", "agree on Nisbet Reach"),
     ("bad", "Missing owner", "state 1084 has no country yet")],
    ("agent", "Define HYB and assign its land", "capital state and deployment provinces"),
    ("file", "common-base.md", "share the tag, state ids and reserved event ids"),
    ("tool", "gate --next", "which ledger rows have their dependencies?"),
    [("agent", "Focus writer", "use a reserved event id in the reward"),
     ("agent", "Event writer", "define that id and the choices it offers")],
    [("file", "Focus text", "own the branch and its localisation keys"),
     ("file", "Event text", "own the event file and its option names")],
    ("file", "Mod wiki", "each handoff names changed pages, or why none"),
    ("agent", "Join shared files once", "combine the blocks and match references to definitions"),
    ("tool", "Check the group", "check.py quick, renders and hoi4.mod_health"),
    ("agent", "Completion auditor", "is the player’s choice worth playing?"),
    [("game", "All references resolve", "keep the evidence for the ledger"),
     ("bad", "Missing event", "return the finding to the event writer")]
], symbol="island")
