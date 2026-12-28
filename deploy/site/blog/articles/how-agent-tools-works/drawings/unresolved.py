from atlas import draw

draw(__file__, "tracks", "Three traces for single_payment with a cost of 3", [
    ("Start each example with treasury = 10. Only the first trace passes.", [
        ("file", "One debit", "Subtract 3. The balance falls to 7."),
        ("tool", "Count and compare", "One deduction of 3. Total loss of 3."),
        ("game", "Pass", "Both checks agree.")
    ]),
    ("A refund hides a second charge in the final balance.", [
        ("file", "Two debits", "Subtract 3 twice. The balance falls to 4."),
        ("tool", "Refund 3", "The balance returns to 7. The trace still has two deductions."),
        ("bad", "Fail", "The net change alone would miss this.")
    ]),
    ("An unknown effect might also write to the treasury.", [
        ("file", "Known debit", "Subtract 3, then call an effect with unknown writes."),
        ("bad", "Incomplete state", "The trace cannot establish the final balance."),
        ("bad", "Unresolved", "The assertion has no reliable answer.")
    ]),
    ("A missing flag is a different kind of uncertainty.", [
        ("agent", "Test a condition", "The effect checks an unlisted country flag."),
        ("tool", "Check closedFlags", "With true, the missing flag counts as unset."),
        ("file", "Open flag set", "Without that promise, the condition stays unresolved.")
    ])
])
