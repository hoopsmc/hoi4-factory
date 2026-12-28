from atlas import draw

draw(__file__, "flow", "One map call changes the build order", [
    ("file", "Geography input", "hybrasil_add_landmass.json"),
    ("tool", "add_landmass", "110 pixels per land province, four rivers requested"),
    [("file", "Map geometry", "provinces.bmp and definition.csv"),
     ("file", "State history", "1082-Channel Harbour.txt and its neighbours")],
    [("bad", "Six names, seven states", "agree on Nisbet Reach"),
     ("bad", "Missing owner", "state 1084 has no country yet")],
    ("agent", "Define HYB and assign its land", "record ids in common-base.md"),
    [("agent", "Country history", "can now name a capital state"),
     ("agent", "Starting forces", "can now use a land province")],
    ("tool", "Inspect the joined files", "check the country against the map again")
], symbol="island")
