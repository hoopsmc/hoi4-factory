[HOI4 Script Extender](/wiki/tools/script-extender) · v0.4.0 · [Windows](https://github.com/hoopsmc/hoi4-script-extender/blob/v0.4.0/docs/LUA.md#windows)

A mod can give a button, icon or label behaviour of its own by the names in the `.gui` file. This works for windows of the game and for windows a mod brings. It needs `hse_feature_lua_windows = yes`.

**Known fault in 0.4.0:** Lua does not find the controls of a window yet. In our test it missed even a button that was visible on the screen, so the calls below change nothing in this version. Use a scripted GUI for now.

## A debt in the politics window

The window `countrypoliticsview` belongs to the game. Add a label `my_debt` and a button `my_button` to it with an [insertion](/wiki/tools/script-extender-insertions), then put this at the top level of a file in `common/lua`.

```
local window = "countrypoliticsview"
hoi4.on_open(window, function()
    local debt = hoi4.element(window, "my_debt")
    debt:set_text(tostring(hoi4.get("my_debt")))
    debt:set_visible(hoi4.get("my_debt") > 0)
end)
hoi4.element(window, "my_button"):on("click", function(ui)
    hoi4.effect.add_political_power(-10)
    ui.element:set_picture("GFX_my_button_used")
end)
```

`on_open` runs whenever the window opens, so it is the place to show the current values. The [finished example](https://github.com/hoopsmc/hoi4-script-extender/tree/v0.4.0/examples/lua_windows/hse_lua_windows) brings the two controls along.

## What a control can do

| Call | Result |
|---|---|
| `hoi4.is_open(window)`, `element:exists()` | Is the window visible, does the control exist |
| `element:set_text(text)` | Writes a localisation key or plain text into an instant text box |
| `element:set_picture(sprite, frame)`, `element:set_frame(n)` | Changes a standard button or icon. Frames start at 1 |
| `element:set_visible(bool)`, `element:set_enabled(bool)` | Shows, hides, enables or disables it |
| `element:position()`, `element:set_position(x, y)` | Reads or sets its place |
| `element:move(x, y, seconds)` | Lets it glide to a place in real seconds, also in a pause |
| `element:size()`, `element:set_size(w, h)` | Reads or sets width and height. The artwork is not scaled |
| `element:point(seconds)` | Sends the mouse pointer to a button, see [lessons](/wiki/tools/script-extender-lessons) |

A call returns `false` when the control is missing or of the wrong kind. List rows and icons on the map are left out.

## Events

`element:on(event, function)` listens for `click`, `right_click`, `hover`, `leave` and `wheel`. Your function receives `ui.window`, `ui.name`, `ui.event`, `ui.shift`, `ui.ctrl` and the control as `ui.element`. For the wheel, `ui.wheel` is 1 upwards and -1 downwards. It runs in the player’s country, also while the game is paused.

Several functions on one control run in the order of their files. With `{replace = true}` as the last argument yours replaces the earlier ones and the game’s own click. When it fails, the click of the game stays available.

## Keys

```
hoi4.hotkey("ctrl+shift+m", function()
    hoi4.effect.add_political_power(10)
end, {window = "countrypoliticsview"})
```

The last argument limits the key to one window. Combine Ctrl, Shift or Alt with a letter, a digit, F1 to F24, an arrow or a key such as Space, Tab, Enter or Esc. Typing in a text field does not trigger it.

## What lasts

A changed look ends when the window closes or the game builds it again. Keep the value in a game variable and show it in `on_open`. Triggers may only read a window. Saving a Lua file under `-debug` replaces its functions.
