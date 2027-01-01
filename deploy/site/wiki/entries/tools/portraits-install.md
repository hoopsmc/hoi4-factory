[HOI4 ComfyUI Portrait Workflow](/wiki/tools/portraits) · v1.0.4 · [Installation guide](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/HEAD/docs/local-install.md)

You need ComfyUI with FLUX.2 Klein support and Python 3.10 or newer. The full and FP8 models need a Hugging Face account that has accepted the FLUX.2 Klein agreement and a read token in `HF_TOKEN`. The GGUF files are not gated.

## Choose a variant

| Variant | Minimum storage | VRAM |
|---|---|---|
| Full | 34 GB | more than 20 GB |
| FP8 | 25 GB | 16 to 20 GB |
| GGUF Q4_K_M | 21 GB | 8 to 10 GB |
| GGUF Q5_K_M | 22 GB | 10 to 14 GB |
| GGUF Q6_K | 23 GB | 12 to 16 GB |
| GGUF Q8_0 | 25.5 GB | 16 GB or more |

## Existing ComfyUI

Run these from a checkout of the repository.

```sh
python scripts/install_workflows.py --comfyui-root /path/to/ComfyUI
python scripts/install_custom_node_packs.py --comfyui-root /path/to/ComfyUI
python scripts/apply_variant.py --comfyui-root /path/to/ComfyUI --variant fp8
python -m pip install -r scripts/requirements-download.txt
python scripts/download_models.py --comfyui-root /path/to/ComfyUI --variant fp8
```

## Windows installer

Run `HOI4-Portrait-Workflows-1.0.4-windows-x64.exe`. It detects the GPU, looks for ComfyUI or offers to install the portable package, and asks for the batch input and output folders. FP8 is pre-selected. ComfyUI limits the AMD ROCm package to RDNA 3, 3.5 and 4.

## RunPod and Comfy Cloud

RunPod rents out computers with a strong graphics card by the hour. Use it when your own card is too small for the portrait workflow.

You find the link to RunPod at the bottom of this page, under **Referral links**. It is a referral link: we get a bonus when you sign up through it. You can also go to the site directly.

The [installation guide](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/HEAD/docs/local-install.md#runpod) has the RunPod command and the [Cloud guide](https://github.com/hoopsmc/comfyui-hoi4-portraits/blob/v1.0.4/docs/comfy-cloud.md) the Cloud steps. Cloud has no GGUF variant, and importing the LoRA needs a Creator or Pro plan. Hosted runs send your inputs away from your machine and may cost money. [Imagegen](/wiki/tools/imagegen-comfyui-portrait-batches) can run a list on RunPod for you.

After installing, restart ComfyUI and open **Workflows**, then **hoi4_portraits**.

## Model files

| File | Size | Role |
|---|---|---|
| `flux-2-klein-9b.safetensors` | 18,157,185,168 bytes | full diffusion model |
| `flux-2-klein-9b-fp8.safetensors` | 9,433,061,528 bytes | FP8 |
| `flux-2-klein-9b-Q4_K_M.gguf` to `Q8_0.gguf` | 5.9 to 10.0 GB | GGUF |
| `Qwen3-8B-Q8_0.gguf` | | text encoder |
| `flux2-vae.safetensors` | | VAE |
| `hoi4_portrait_flux2_klein_9b_lora_000002500.safetensors` | | style LoRA |

`models.json` lists each file with its folder, pinned Hugging Face revision, size and SHA-256. `download_models.py` checks size and hash of each download. `--verify-only` checks what is installed, `--only <file>` limits the run, `--gguf-quants` picks the quantizations and `--workers` sets parallel downloads.
