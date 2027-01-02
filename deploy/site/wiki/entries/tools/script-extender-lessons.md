[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Guide a player through a lesson](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/examples/guide/README.md)

A tutorial that says “open the menu at the top right” loses players who do not find it. The extender can move the real mouse pointer to the button, and the player decides whether to click. Moving the mouse, a click or Escape ends the help at once.

The pointer needs `hse_feature_guide_pointer = yes`. It is experimental, so keep your lesson playable without it.

**Known fault in 0.4.0:** a button given by its name is not found yet. Use measured places in `hse/guide_targets.txt`, as the [guide in the release](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/examples/guide/README.md) describes, and leave the name out, because a name wins over a measured place.

## Name the buttons

Put one line for each destination into `hse/guide_elements.txt`: a short name, the window and the button from the `.gui` file.

```
# alias window button
menu topbar menu_button
```

The position is read from the drawn button in each frame. The pointer therefore still arrives when the window moved or the interface is scaled. It does not scroll a list for you.

## Send the pointer

In the player’s country, clear the flags of other destinations and set `hse_guide_open`. Leave at least a tenth of a second with the mouse still, then set one destination.

```
set_country_flag = hse_guide_to_menu
```

Clear the destination before the next one, and both flags when the lesson ends. A window has up to three seconds to open. When the button is hidden or covered, the pointer stays where it is and the log gives the reason. Never make a step wait for the arrival.

From [Lua](/wiki/tools/script-extender-lua-windows) one call does the same without flags or a file.

```
hoi4.element("topbar", "menu_button"):point(0.9)
```

## Keep the clock still

A lesson that already holds the game with `hse_pause_hold` while its window is open can ask for more time than the usual two minutes.

```
if = {
	limit = { hse_feature_guide_pause = yes }
	set_country_flag = hse_guide_pause
}
```

The pause then survives a save and is asked for again after loading. Space and the pause button still work, and a pause the player already had stays theirs. Clear `hse_guide_pause` before the lesson lets go of `hse_pause_hold` or hands over to another window. The marker alone pauses nothing.

The [rules and screen](/wiki/tools/script-extender-rules-and-screen) page has the entries for both pauses with their exact conditions.
