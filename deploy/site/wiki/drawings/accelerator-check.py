from _flow import flow

flow("accelerator-check", [
    [("file", "One start state", "365 game days, speed 5")],
    [("game", "off-a", "plain"), ("game", "off-b", "plain"), ("tool", "on-a", "accelerated"), ("tool", "on-b", "accelerated")],
    "monthly autosaves as text",
    [("plain", "C0 off-a = off-b", "C1 on = off", "C2 reaches day 365", "C3 wall time <= 1/1.2", "C4 log names the build")],
])
