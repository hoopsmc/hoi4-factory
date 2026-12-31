from atlas import draw

draw(__file__, "tracks", "Stages of the four graphs", [
    ("source", [("tool", "Crop, upscale"), ("agent", "Restore"), ("agent", "Style x3"), ("file", "Save")]),
    ("batch", [("tool", "Crop, upscale"), ("agent", "Restore"), ("agent", "Style"), ("file", "Save")]),
    ("processing only", [("tool", "Crop, upscale"), ("agent", "Restore"), ("file", "Save")]),
    ("text to image", [("you", "Prompt"), ("agent", "Style"), ("file", "Save")]),
])
