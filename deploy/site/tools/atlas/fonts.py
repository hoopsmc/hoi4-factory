"""Cuts the two OFL faces of the map down to Latin static cuts, shared by the drawing and the page."""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), 'fonts')
for name, path, wght in [('name', 'cormorant/Cormorant[wght].ttf', 700), ('text', 'alegreya/Alegreya[wght].ttf', 500)]:
    f = instantiateVariableFont(TTFont(os.path.join(src, path)), {'wght': wght})
    o = subset.Options(); o.layout_features = ['kern', 'liga']
    s = subset.Subsetter(o); s.populate(unicodes=list(range(32, 383)) + [0x2018, 0x2019, 0x2013]); s.subset(f)
    f.flavor = 'woff'; f.save(os.path.join(out, name + '.woff'))
    f.flavor = None; f.save(os.path.join(out, name + '.ttf'))
