from atlas import draw

draw(__file__, "sequence", "One land battle can reach several countries", [
    ("game", "Game"), ("tool", "Extender"), ("file", "Mod")
], [
    (0, 1, "A land battle starts while time runs in a single-player campaign.", "game"),
    (0, 1, "Group the divisions by country. Keep the two lists for the result.", "game"),
    (1, 2, "At hour end, send hse_on_battle_started once per country on each side.", "tool"),
    (1, 2, "ROOT is the receiving country. FROM is its first enemy.", "file"),
    (1, 2, "FROM.FROM is the state where the battle takes place.", "file"),
    (0, 1, "The battle ends. Use the saved list for a side left without divisions.", "game"),
    (1, 2, "At hour end each winning country gets hse_on_battle_won.", "tool"),
    (2, 0, "In the winning country's scope, add_war_support = 0.01 gives one percentage point.", "game"),
    (1, 2, "Each losing country gets hse_on_battle_lost. The winner's reward does not run here.", "tool")
])
