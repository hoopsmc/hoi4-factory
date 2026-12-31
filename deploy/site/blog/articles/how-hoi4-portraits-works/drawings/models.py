from atlas import Sheet, SOFT

for phone in (False, True):
    s = Sheet(__file__, phone)
    s.label("Weights and the stage that uses them", "page")
    groups = [
        ("Framing", [("file", "MediaPipe, YuNet", "face boxes"), ("file", "BiRefNet", "subject mask"), ("file", "RealESRGAN x2", "upscale")]),
        ("Every sampler", [("file", "FLUX.2 Klein 9B", "diffusion model"), ("file", "Qwen 3 8B", "reads the prompt"), ("file", "FLUX.2 VAE", "pixels and latents")]),
        ("Adapters on the model", [("file", "Adonis Base, Post", "restoration"), ("file", "HOI4 LoRA", "2500 steps, style")]),
    ]
    for i, (title, nodes) in enumerate(groups):
        s.y += 18 if i else 0
        _, h = s.text(0, s.y, title, 17 if phone else 20, SOFT)
        s.y += h + 10
        keys = [f"g{i}n{j}" for j in range(len(nodes))]
        if phone:
            for j, node in enumerate(nodes):
                s.y += 10 if j else 0
                s.row([keys[j]], [node], margin=6)
        else:
            s.row(keys, nodes)
    s.save()
