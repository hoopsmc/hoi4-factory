from atlas import draw

draw(__file__, "flow", 'One turn', [[('tool', 'Host', 'renew lease, check grant')], [('tool', 'Host', 'reserve the cost')], [('agent', 'Worker', 'one provider call')], [('tool', 'Host', 'settle, run tool calls')], [('file', 'Save conversation', 'then next turn')]], symbol='robot', loop=('r4c0', 'r0c0'))
