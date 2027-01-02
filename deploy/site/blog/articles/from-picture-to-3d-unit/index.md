---
title: "Building a HOI4 3D unit: rig, clips, PdxMeshAdvanced textures, entities"
short: "The whole route from a reference picture to a unit on the map: model generation, rig, animation clips, scale, shader textures, export, checks, review and the script blocks."
date: 2026-12-31
updated: 2026-12-31
kind: article
topic: 3D units
order: 11
next: hoi4-blender-tools
cover: cover.jpg
coverAlt: "The nine stages of the 3D unit pipeline as a diagram"
---

A unit on the Hearts of Iron IV map is a mesh, a set of skeletal animations, three textures and a few script blocks that name them. This pipeline builds those from a reference picture. The [Agentic HOI4 Modding kit](/blog/agentic-hoi4-modding-kit) holds the route as the `hoi4-3d-model-pipeline` skill. A generator (Tripo by default, Meshy as the second provider) makes the model, Blender fits it to the game, and [HOI4 Blender Tools](/blog/hoi4-blender-tools) reads and writes the game's binary files. [HOI4 Blender Tools: the game's mesh and animation files in Blender](/blog/hoi4-blender-tools) covers the file formats, the credit prices and a tank example. This article goes through the rig, clip rules, textures, repairs, limits and script blocks.

The difficulty is that a generated model is not a game unit. It has no skeleton the game's animations fit, the wrong size and textures whose channels mean something else to the shader, and many mistakes show only as a unit that slides, stands still or turns black. The route has limits too: tails and extra limbs have no rig step, a two-handed grip is not solved, thin parts of generated tanks stay soft in close-up and a passed check does not mean the unit looks good.

::overview name="pipeline" alt="Nine stages: picture, model, rig, clips, intake and scale, textures, export, checks and script files" caption="The route of one unit. Open a stage to follow it below. Gold marks a person's choice, violet the agent, blue a tool, grey a file, green the game and red a failed check."

## The reference picture

The generator takes its colours, its pose and the side each piece of gear sits on, and the later stages do not repaint the result. The Blender stage even refuses a Tripo unit whose diffuse texture differs from the generator's export by a global colour transform: a 3 by 3 colour matrix plus offset that explains the change. A different look means a new picture and a new model.

A **job** is one unit's entry in a JSON file, with a folder of its own for every input, report and export. A text prompt alone never makes the reference. A fantasy subject starts from its own designed art. A real tank, ship or uniform starts from photographs, plans or museum pieces, each recorded with its source page and SHA-256. Every source goes into the job's `reference_sources` list, and the picture review refuses a job whose list is empty. The review answers six checks with true or false: a single subject, a complete silhouette, separated components, a neutral background, no multi-view board and no side profile sheet.

For a soldier the rig sets the demands. Tripo copies the pose of the picture into the skeleton, so the picture shows one full body from the front with the feet visible on a plain light background. The arms hang about 30 degrees away from the body with background between arm and torso. Both hands are open and empty. A held weapon or a clenched fist rigs badly, which is why weapons are separate models. A building or ship follows other rules: a raised three quarter view, the whole object in frame, soft light without cast shadows, no paved base plate, and posts and braces at least about 1.5 percent of the longest side, because thinner lattice comes out as torn sheets.

::drawing name="picture" part="Reference picture" inside="hoi4-imagegen" alt="Sources go into a list, a picture is drawn to the pose rules, and a review checks single subject, silhouette and background before any paid step" caption="The picture and its review. The kit records the six answers."

## Model generation

One picture is enough for a soldier. A static object gets no rig or clips from the generator. A tank takes the HD Model at 15,000 triangles from the picture and three views generated from it. Planes, ships, guns and buildings take Smart Mesh, Tripo's low polygon mode. Each kind of model has a **preset**, a file of generator settings, pose, clip candidates, checks and credit cap, so nobody sets a slider by hand.

Two measurements run on the free GLB export before the rig is paid for. `span_check.py` compares the width over height of the model with that of the picture and fails a difference above one tenth of the picture's ratio, since no later step brings back a short wing or arm. For four-legged bodies `proportion_check.py` compares neck length and belly height, each as a share of the total height, and fails a share that differs from the picture's by more than three tenths of the picture's share. A neck that measures 0.22 of the height in the picture and 0.12 in the model fails.

Generated side views need a look before they feed a model. On a building seen from three quarters the free multi-view invented parts the picture did not have, such as an extra chimney. A defect in the mesh is answered with another mode, more triangles, separate parts or a repair step. The kit does not allow cutting detail out of the design to make a step pass.

::drawing name="model" part="Model generation" alt="The picture goes to the generator, the GLB export is measured against the picture, and only a passing model is rigged" caption="Generation and the two measurements that stand between the paid model and the paid rig."

## Rig and weights

The auto-rig is Tripo's humanoid rig with the Mixamo skeleton preset. The game's shader sets two limits (`gfx/FX/pdxmesh.shader`): at most 50 bones in a skinned mesh and at most four bone weights on a vertex. A **weight** is the share with which a vertex follows a bone. The finger bones are folded into the hands, which removes most of a human skeleton's small joints.

Three things the humanoid rig does not give are added in Blender.

A long cloak is bound to the thighs and a wing membrane to the arms. For both the kit builds extra chains of bones, two to four bones in a chain and two to six chains in a region, out of what is left of the 50. A cloak then follows the spine at the top and the hips at the hem through a spring.

A weapon is its own model on its own `Weapon` bone. The grip stage closes the fingers around the haft, holds it in idle, move, defend and retreat, lets the hold fade when the attack starts and drops the weapon at the fall of the death clip.

Four-legged bodies skip the auto-rig: the generator delivers a plain model, and the kit rigs it in Blender and makes its clips there. A mount and its rider are two jobs: the mount carries a locator called `Saddle_Node`, exported without rotation, and the rider's entity attaches to it, the way vanilla cavalry is built.

A tank is one rigid body on the hull bone of vanilla's light tank skeleton and plays that skeleton's clips.

A skin can pass its own clips and fail the next one it plays. `skin_stress.py` therefore poses the exported skin through a fixed range of motion (raised arms, an overhead strike, a lunge, a bend with a twist, a fall) without starting Blender.

::drawing name="rig" part="Rig and weights" alt="A humanoid rig with added bones and a quadruped rig with a saddle node, both within 50 bones and four weights" caption="The skeleton a unit ends up with and the two limits of the shader."

## Animations and their states

An infantry unit needs six clips: idle, move, attack, defend, retreat and death. Its entity declares eight states, where `support_attack` plays the attack and `training` plays the idle. A cavalry entity declares seven states, without death. An armor entity declares nine, also without death, and its extra states `move_snow` and `move_mud` play the move.

For two-legged bodies the clips come from Tripo's preset library of 96 motions, which is free in the web app, or from a text instruction at 20 credits for up to five seconds. Four-legged bodies get clips made by the kit in Blender, and tanks, guns, ships and planes use vanilla's. The agent applies several candidates to each role, measures them and keeps one. Two preset names change on export (`defeat` arrives as `defeat_02` and `defeat_02` as `defeat_03`), so names are read from the file. The export keeps the clips in place: a clip other than the death whose hips travel more than a tenth of the hip height is refused, unless the job allows that much for a lunge, because the game moves the unit itself. Every unit type in a mod holds its own clips, recorded in a claims file, and only a reskin of the same people shares them.

Soldiers, riders and creatures play at 30 frames per second. Vanilla's tank and artillery clips run at about 15. No joint may turn more than 37 degrees in one frame, vanilla's fastest, and sudden snaps in the generator's clips are spread over neighbouring frames.

Clips are judged in the size of the division designer preview, 249 pixels square, and the still model at map size, about 60 pixels tall. An attack whose outline barely changes there fails, and so does a retreat that shows the same poses as the move.

::drawing name="clips" part="Clips and states" alt="Six clips on the left, the entity states that play them on the right" caption="Which clip plays in which of the eight states of an infantry entity."

## Intake, scale and triangle count

The **intake** is the script that takes a Tripo export into the job. It records the name, size and SHA-256 of each export, renames Tripo's bones to the kit's names, folds the finger bones into the hands and writes one file per animation **role**, the slot a clip fills, such as idle or attack. Stray joints without children or animation are dropped and their vertex weight moves to the nearest bone.

Scale is in game units, not metres. Vanilla infantry is 7.35 units tall with an entity scale of 0.8, so it stands 5.88 units on the map. A soldier-sized job takes `target_height_m` 7.35, and the run refuses a unit under half or over three times its vanilla reference. The `review_unit.py` renders frame every unit to fill the picture, so a wrong size does not show there. `preview_size.png` draws it at game scale beside a vanilla unit.

Triangle budgets differ by kind. The unit profile aims at 21,000 triangles within 12,000 to 50,000, with a hard maximum of 90,000. The limits for static kinds are read from vanilla meshes: 3,948 for a vehicle, 2,252 for a plane, 10,674 for a ship, 12,348 for a building. Reducing a 20,000 triangle model to the tank figure crumples the hull and turns the barrel into a blade, so the HD Model builds the tank at 15,000 itself, the kit keeps it whole with a warning, and the other static kinds are made near their budget in Smart Mesh. A separate engine limit applies: one mesh stream holds at most 65,535 vertices, and every sharp edge or texture seam splits a vertex in two, as the [Blender Tools article](/blog/hoi4-blender-tools) shows.

::drawing name="mesh" part="Intake, scale and budget" alt="The rigged export goes through the intake and the Blender stage, which is held to a height and a triangle budget" caption="From the export to game size."

## Textures and the channels of the shader

A unit normally uses the shader `PdxMeshAdvanced`, in its skinned form for soldiers. It reads three textures per material, written as DXT5 with a full mip chain. Vanilla unit textures are DXT5 or DXT1 with mips in 736 of 743 files. Without mips the zoomed out map shimmers, and an uncompressed texture takes four times the memory.

The channels do not mean what the generator's maps mean.

| Map | Channel | Meaning in the game |
|---|---|---|
| diffuse | RGB | colour of the surface |
| normal | green | x of the surface direction |
| normal | alpha | y of the surface direction |
| normal | blue | emitted light, kept black |
| specular | green | specular strength |
| specular | blue | metalness |
| specular | alpha | glossiness, the inverse of roughness |

The normal packing is called RRxG: x in the green channel, y in alpha. A tangent space normal map from any other tool has its blue channel near full, which the game reads as glow. The provider delivers roughness, so the specular alpha is `255 - roughness`. The red channel is an unused mask and is written as 0.

Gloss has to be brought down to the game's range. Vanilla unit specular maps are dull, with mean metalness 10 to 21 and mean gloss 36 to 87, and unscaled provider maps render as white speckles. Meshy's metalness is multiplied by 0.35 and its gloss by 0.65. A Tripo job maps its gloss onto the range of vanilla infantry and uses a specular level of 56. Each packed channel is resized on its own, because resizing the four together blends gloss into colour.

Sizes follow the consumer. New component textures default to 1024 pixels, an existing body atlas may stay at 2048, and most vanilla static kinds use 512. A tank preset uses 1024. A static building takes `PdxMeshAdvanced` and a landmark `PdxMeshAdvancedSnow`, the shaders of their vanilla kinds, and scrolling tank tracks use `PdxMeshAdvancedAnim`.

::drawing name="maps" part="Textures and channels" alt="Provider colour, normal and roughness maps are repacked into diffuse, RRxG normal and specular textures and saved as DXT5 with mips" caption="Repacking the provider maps for PdxMeshAdvanced."

## Export to mesh and anim

The Blender stage scales the unit against vanilla infantry, puts every clip on the ground and writes one `.mesh`, one `.anim` per role and the three DDS textures. It then imports the files again to show that they load. The output sits in the job folder with a `registration.md` that holds the script text. All file names start with the job's **runtime stem**, a short name such as `axe_soldier`. What the two binary formats hold and how the byte exact round trip is tested is in the [Blender Tools article](/blog/hoi4-blender-tools).

Clips are compared between keys as well. The game blends between samples, so a foot can sit on the ground at both keys and cut through it halfway. The `contact` command on the main branch of HOI4 Blender Tools, not yet in release 0.1.1, reports that for a held weapon or a planted foot.

::drawing name="export" part="Export" alt="The Blender stage writes a mesh, six anim files and three DDS textures, then imports them again" caption="The files of one unit."

## Checks, repairs and review

File checks come first. `check_unit_files.py` reads the exported files against limits measured on vanilla units: bones and weights, triangles and vertices per stream, texture format, holes, winding, stretched edges, feet on the ground, knees that bend backward, clips that are still or identical, and with the mod folder given, whether every state and sprite is registered. `tripo_checks.py` adds the faults of generated clips.

A fault the checks name is repaired without spending credits. The mesh repairs run in Blender, the stretch and ground repairs need no Blender. `repair_unit.py` takes the exported unit, works on a copy and reports the checks before and after:

- **winding** turns faces that point the wrong way. The game hides back faces, so a flipped face is a hole.
- **bridges** cuts surfaces that fuse parts which move apart, such as a hand joined to a thigh.
- **holes** closes open loops up to a set number of edges, 16 by default.
- **weights** blends hard weight edges inside one skin.
- **stretch** smooths the weights where the unit's own clips stretch or squash edges.
- **ground** shifts the root keys so the lowest point meets the ground.

Holes are judged by looking, because a model keeps harmless open edges on trims and plates. `check_holes.py` renders 17 views at rest and in frames of every clip, once with back faces hidden and once shown. Pixels that only back faces cover are holes. The largest patch may not exceed what vanilla's infantry and horse show: 50 pixels at a 256 pixel tile, 58 in a death clip.

Then a reviewer that did not build the unit looks at it. `review_unit.py` renders every clip from front, left, back, right, the map camera and below, one frame every half second, with back faces hidden on magenta so that a hole is visible. Only a reply with a pass and no defects passes, and after a fix a new reviewer looks again.

The agent does not start the game for this. After the review the script blocks are written, and the player sees the unit idle, moving and fighting on the next launch, directly or through [HOI4 Live Tools](/blog/hoi4-live-tools). If a model is missing or the log complains, [HOI4 Agent Tools](/blog/hoi4-agent-tools) can explain the line.

::drawing name="test" part="Checks and review" alt="File checks, render sheets, a fresh reviewer, the script blocks and the next launch" caption="The order of the checks. A defect goes back to a repair or a new clip."

## The script files that make it a unit

Three kinds of block connect the files. The game reads the first from a `.gfx` file, the other two from `.asset` files. This is the kit's own output for a soldier with the file stem `axe_soldier`.

```hoi4 gfx/entities/mod_units.gfx, inside objectTypes (shortened)
pdxmesh = {
	name = "axe_soldier_mesh"
	file = "gfx/models/units/axe_soldier/axe_soldier.mesh"
	meshsettings = {
		name = "axe_soldier"
		index = 0
		texture_diffuse = "axe_soldier_diffuse.dds"
		texture_normal = "axe_soldier_normal.dds"
		texture_specular = "axe_soldier_specular.dds"
		shader = "PdxMeshAdvanced"
	}
	animation = { id = "idle" type = "axe_soldier_idle_animation" }
	animation = { id = "attack" type = "axe_soldier_attack_animation" }
}
```

```hoi4 One animation and the entity (shortened)
animation = {
	name = "axe_soldier_idle_animation"
	file = "axe_soldier_idle.anim"
}

entity = {
	name = "axe_soldier_entity"
	pdxmesh = "axe_soldier_mesh"
	default_state = "idle"
	state = { name = "idle" animation = "idle" animation_blend_time = 0.3 animation_speed = 1.0 }
	state = { name = "attack" animation = "attack" animation_blend_time = 0.2 animation_speed = 1.0 looping = no next_state = "attack" }
	scale = 0.8
}
```

The names chain: the sub-unit's `sprite` is the entity name without `_entity`, the entity names the `pdxmesh`, the `pdxmesh` names the mesh file, textures and animation ids, and each `animation` block names one `.anim`. `meshsettings` is matched by shape name and index, and a shape with two mesh streams needs one block for each.

`wire_unit.py` writes these blocks between `# wire_unit begin` and `# wire_unit end` comments, so a rerun replaces its own lines only. To put the model on a vanilla unit for one country it adds a copy of the entity named after the tag, such as `TAG_light_armor_entity`. For a new sub-unit it copies a vanilla definition and writes localisation and counter sprites. Sounds are events in a state with a time in seconds, taken from the game's own sound effects.

::drawing name="register" part="Script files" alt="Sub-unit sprite, entity, pdxmesh, animation blocks and the binary files, each naming the next" caption="The chain of names from the sub-unit to the files. One broken link and the unit is missing or frozen."

## Typical faults and how each shows

| What shows | Cause | Check | Remedy |
|---|---|---|---|
| Ground visible through the body | hole or flipped face | UNIT-HOLE, UNIT-WINDING | winding and holes repair |
| Webs or spikes between limb and body | fused surfaces | UNIT-BRIDGE | bridges repair |
| Skin tears at armpit or hip in a clip | hard weights stretch under the clips | UNIT-ANIM-STRETCH | stretch repair |
| Unit walks like a bird | knee bends backward | UNIT-ANIM-KNEE | other clip |
| Clip plays a quarter slow | written at 24 fps | UNIT-ANIM-FPS | retime to 30 |
| Frozen pose in one state | role without a clip, or bones the mesh lacks | UNIT-ROLE-MISSING, UNIT-ANIM-JOINTS | register the clip, match the skeleton |
| White speckles | gloss far above vanilla | UNIT-DDS-SHINY | scale the specular map |
| Parts glow | blue in the normal map | UNIT-DDS-EMISSIVE | black blue channel |
| Shimmer when zoomed out | no mips | UNIT-DDS-MIPS | DXT5 with mips |
| Weapon through the head | grip or clip | UNIT-PROP-CLIP | shorter weapon, other grip |
| Rider on nothing or tilted | missing or rotated saddle | UNIT-NODE-MISSING, UNIT-NODE-ORIENTATION | export the node unrotated |
| Animated unit is silent | state without sound event | UNIT-SOUND-MISSING | add sounds and wire again |

## What the route does not solve

- A polearm held rigidly in one hand fails the library's two-handed swings, and there is no two-handed grip step.
- Tails and extra limbs have no rig step. A wing membrane can still cross in front of the body in some clips.
- Library clips often fail review where the torso twists hard.
- Thin machine gun barrels, small hatch blocks and painted spokes of generated tanks stay soft in close-up.
- Pale faces and torn hems disappear at map size, so likeness is judged on the close sheets.
- Which kinds of model have passed two reviews is listed in the kit's [3D units guide](https://github.com/hoopsmc/Agentic-HOI4-Modding/blob/main/docs/3d-units.md). Read it before paying credits for a winged beast, a slim mount or an armed soldier.

## How to start

The kit installs with **3D models workflow** ticked in [HOI4 Agentic Setup](/blog/hoi4-agentic-setup). The setup adds Blender 5.3.1 if none of 5.1 to 5.3 is present, HOI4 Blender Tools and the pipeline. The Tripo route needs a Tripo account and no API key. The agent is told `Make a 3D unit for <unit> with the hoi4-3d-model-pipeline skill`, asks for a credit budget, and stops at it. Models made on a free Tripo account are public, a paid plan keeps them private.

::service name="tripo" alt="A reference picture of a tank beside the finished 3D model" text="Builds the 3D model, the skeleton and ready-made motions from your picture. The workflow uses it by default."

::service name="meshy" alt="A walking robot as a 3D model and the same robot firing on the game map" text="The second generator the workflow supports, for a model from the same picture."
