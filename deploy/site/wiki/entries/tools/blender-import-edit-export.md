[HOI4 Blender Tools](/wiki/tools/blender) · v0.1.1 · [Editing guide](https://github.com/hoopsmc/hoi4-blender-tools/blob/v0.1.1/README.md#edit-a-unit)

Tested in Blender 5.1.2, 5.2.2 LTS and 5.3.1. The add-on works offline.

## Steps

1. **File, Import, Hearts of Iron IV (.mesh)**. If the game assigns textures separately, select the matching `.gfx` file in the import options.
2. Select the armature before importing an `.anim`. Give a horse and rider their own actions.
3. Press N in the 3D Viewport and open **HOI4**. **Map Distance** shows the on-map size.
4. Select the whole model with its collision shapes and locator empties and choose **Check for HOI4**. It finds missing bones, invalid weights, loose vertices, unapplied scale and textures that cannot be found.
5. Export a copy from the panel or **File, Export**. Imported clips keep their frame rate and new ones default to 30 fps.

## A new model

Select a mesh in Object Mode, use **Set HOI4 Material** on each used slot and give DDS file names relative to the model folder. Apply scale before binding. A skinned model needs an Armature modifier and vertex groups named like the bones.

## Limits

Existing parts and locators of an imported model can be renamed, but new ones cannot be added. A material stream holds up to 65,535 vertices with four positive bone weights each. Apply geometry modifiers and bake shape keys before export. A sheared transform cannot be stored. Imported meshes keep their stream assignments, skeleton and locator list, and an export that would drop one is refused. The map preview uses Blender lighting, so check the look in the game.

The add-on writes to a copy. Keep the original until the new one is verified in the game.
