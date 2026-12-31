from atlas import draw

draw(__file__, "tracks", "Provider maps into shader channels", [
    ("Colour", [("file", "Base colour", "kept, no grade"), ("file", "diffuse", "RGB colour")]),
    ("Surface direction", [("file", "Normal map", "x, y, z in RGB"), ("file", "normal RRxG", "x green, y alpha, blue black")]),
    ("Material", [("file", "Metal and roughness", "scaled to vanilla"), ("file", "specular", "G strength, B metal, A = 255 - roughness")]),
    ("All three", [("tool", "Convert", "one channel at a time"), ("game", "DXT5", "full mip chain")]),
])
