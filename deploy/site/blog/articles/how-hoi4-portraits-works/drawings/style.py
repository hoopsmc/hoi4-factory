from atlas import draw

draw(__file__, "flow", "What goes into the style sampler", [
    [("file", "Restored image", "reference latent"), ("you", "Trigger", "phrase"), ("file", "Model", "with the LoRA")],
    ("agent", "KSampler, three times", "Euler, 4 steps, CFG 1"),
    [("file", "seed 1", "757254..."), ("file", "seed 2", "629907..."), ("file", "seed 3", "42")],
])
