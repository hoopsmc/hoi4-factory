from atlas import draw

draw(__file__, "sequence", "A modern client follows a background test", [
    ("agent", "Client"), ("tool", "Server"), ("tool", "Worker")
], [
    (0, 1, "Negotiate the Tasks extension and request hoi4.mechanic_test as a task.", "agent"),
    (1, 0, "Return the task handle. The client can disconnect.", "file"),
    (1, 2, "Run the job in a separate process. A warm worker can reuse its indexes.", "tool"),
    (0, 1, "Reconnect as the same identity and call tasks/get.", "agent"),
    (1, 0, "While the job runs, return its current status.", "tool"),
    (2, 1, "Return the tool result with its linked report.", "file"),
    (0, 1, "Poll with the same handle.", "agent"),
    (1, 0, "A completed task carries the result, even if the tool set isError to true.", "file"),
    (1, 0, "If execution or storage failed instead, the task itself failed.", "bad")
])
