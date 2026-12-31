from _flow import flow

flow("extender-load", [
    [("game", "hoi4.exe starts", "loads winmm.dll beside it")],
    [("tool", "Build check", "1.20.3.0.bb4c (9926)", "hse-disabled.txt, hse-shared.txt")],
    [("file", "hse.log", "ON with version, or OFF with", "reason, and features left off")],
    [("tool", "Modules installed", "hse_feature_<module> says yes")],
    [("file", "Mod to extender", "hse_ flags and", "hse/insertions/"), ("game", "Extender to mod", "on_action", "hse_on_<moment>")],
])
