from atlas import draw

draw(__file__, "flow", "The country history check", [
    ("file", "history/countries", "read each selected file"),
    ("tool", "Parse nested blocks", "keep key, operator, value and line"),
    [("agent", "Enter an if, else_if or else", "mark its direct children as conditional"),
     ("agent", "Enter a date block", "its direct children are history fields")],
    [("bad", "oob is a scalar here", "LOAD-OOB-IN-IF reports the line"),
     ("game", "oob is allowed here", "no finding from this rule")],
    ("file", "Regression fixture", "put both cases in one country file"),
    ("tool", "Compare the complete list", "expect one finding on line 3, none for the date")
], symbol="page")
