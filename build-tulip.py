"""Build the Shavora Tulip display face from the bundled Fraunces (SIL OFL).
Run with Python, fonttools and brotli. Keep Fraunces-OFL.txt alongside the CSS.
"""
from pathlib import Path
from io import BytesIO
from base64 import b64encode
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import RecordingPen

root = Path(__file__).parent
if (root / 'dist').exists():
    root /= 'dist'
font = TTFont(root / 'navora-editorial.ttf', recalcTimestamp=False)
glyphs = font['glyf']

# Replace the dot with a three-petal cup, preserving the stem and side bearings.
for letter, center in [('i',295),('j',287)]:
    recording = RecordingPen()
    glyphs[letter].draw(recording, glyphs)
    pen = TTGlyphPen(None)
    for method, args in recording.value:
        getattr(pen,method)(*args)
        if method == 'closePath':
            break
    pen.moveTo((center,1090))
    pen.qCurveTo((center-191,1120),(center-177,1376))
    pen.qCurveTo((center-108,1350),(center-77,1294))
    pen.qCurveTo((center-64,1371),(center,1446))
    pen.qCurveTo((center+64,1371),(center+77,1294))
    pen.qCurveTo((center+108,1350),(center+177,1376))
    pen.qCurveTo((center+191,1120),(center,1090))
    pen.closePath()
    glyphs[letter] = pen.glyph()

# Turn the ascender serifs into paired leaves. The shared curve starts
# at the left side of the stem and returns to its right side.
leaf = [(0,1315),(-20,1340),(-54,1356),(-100,1380),(-138,1410),
        (-152,1452),(-149,1475),(-97,1474),(-49,1453),(11,1407),
        (34,1380),(79,1453),(139,1491),(196,1505),(211,1506),(211,1455)]
for letter,start in [('b',9),('d',2),('h',21),('k',11),('l',23)]:
    g = glyphs[letter]
    x = g.coordinates[start][0]
    for offset,(dx,y) in enumerate(leaf,1):
        g.coordinates[start+offset] = (x+dx,y)
    g.removeHinting()

# Upturned leaf at the end of the capital L.
g = glyphs['L']
for index,point in enumerate([(911,98),(945,169),(970,237),(1000,347),
                              (1049,443),(1136,478),(1201,483),(1205,434),
                              (1190,323),(1158,253),(1088,19)],11):
    g.coordinates[index] = point
g.removeHinting()
names = font['name']
for key,value in {1:'Shavora Tulip',2:'Regular',3:'Shavora Tulip Regular 1.0',
                  4:'Shavora Tulip Regular',5:'Version 1.0',6:'ShavoraTulip-Regular',
                  16:'Shavora Tulip',17:'Regular'}.items():
    names.removeNames(nameID=key)
    names.setName(value,key,3,1,1033)
font.flavor='woff2'
data=BytesIO()
font.save(data)
TTFont(BytesIO(data.getvalue()))
encoded=b64encode(data.getvalue()).decode()
(root/'tulip.css').write_text("/* Shavora Tulip, derived from Fraunces. See Fraunces-OFL.txt */\n"
    "@font-face{font-family:'Shavora Tulip';font-display:swap;font-weight:400;"
    "src:url(data:font/woff2;base64,"+encoded+") format('woff2')}\n")
