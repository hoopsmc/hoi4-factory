from _flow import flow

flow("portraits-source", [
    [("you", "One photo", "LoadImage")],
    [("tool", "Prepare", "face detection, subject mask,", "adaptive crop, RealESRGAN,", "saved to processed/")],
    [("tool", "Adonis Base, then Post", "6 steps each, seed 42,", "saved to restored/,", "one red switch turns it off")],
    [("tool", "Three style samplers", "FLUX.2 Klein + style LoRA 1.0", "4 steps, CFG 1, euler, simple")],
    [("file", "1024x1365", "master PNG"), ("file", "156x210", "PNG and", "dds/ (BGRA)")],
])
