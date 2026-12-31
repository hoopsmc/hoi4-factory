from atlas import draw

draw(__file__, "sequence", 'A program answers from the wiki', [('agent', 'Program', ''), ('file', 'Wiki', '')], [(0, 1, 'get /wiki/index.json', 'agent'), (1, 0, 'collections, edition, digest', 'file'), (0, 1, 'get one collection index', 'agent'), (1, 0, 'names, headings, links', 'file'), (0, 1, 'get the one page needed', 'agent'), (1, 0, 'HTML of the page', 'file'), (0, 1, 'cite canonical#heading', 'agent')])
