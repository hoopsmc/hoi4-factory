[HOI4 Imagegen](/wiki/tools/imagegen) · v1.0.3 · [How-to](https://github.com/hoopsmc/hoi4-imagegen-mcp/blob/v1.0.3/docs/how-to.md#3-make-a-first-image)

## 1. Find the family

`hoi4.image_families { "family": "focus" }` shows the tool that serves it, the canvas (100x88 unless the mod overrides it), the checks, the review questions and the style references.

## 2. Plan

```json
hoi4.image_icon {
  "family": "focus",
  "feature_slug": "iron_pact",
  "asset": "steel_gate",
  "brief": "A heavy steel gate in a mountain pass, painted style"
}
```

The reply has the prompt, references, provider, cost estimate, output paths and a `plan_id`. Nothing has been spent.

## 3. Generate

Send the same request with `"approve": true` and an `idempotency_key`, or call `hoi4.image_generate` with the `plan_id`. The candidate is named like `iron_pact.steel_gate-v1`. Repeating a key returns the stored candidate and does not pay again.

## 4. Process, validate, preview, review

Run `hoi4.image_process`, then `hoi4.image_validate` and `hoi4.image_preview`. Look at the native size panel first, then at the sheet beside vanilla art. `hoi4.image_review` takes a verdict and the family questions. An approval needs a preview of that exact file and a passing vanilla match check, and returns an `approval_id`.

## 5. Install

`hoi4.image_install { "target": "iron_pact.steel_gate-v1-p1", "approval_id": "apr-..." }` writes `gfx/interface/goals/iron_pact/focus_steel_gate.dds` and puts the sprite and its `_shine` entry into `docs/assets/iron_pact/gfx_handoff.md`. Add `"mode": "register"` to insert them into the mod `.gfx` file. Installed does not mean checked in game, so start the game and look.

## Common refusals

| Message | What to do |
|---|---|
| `no_transparency_in_source` | Regenerate. A chroma key pre-step only helps with one flat background colour |
| `GFX-FAMILY-MISMATCH` | Use the family that has this size |
| `review_vanilla_mismatch` | Fix the art, or override with a written reason for a deliberate mod style |
| `uncertain_previous_attempt` | Check the provider usage page, then retire the key with `hoi4.image_cancel` |
