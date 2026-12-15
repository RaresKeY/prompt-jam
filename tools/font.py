"""Construct the two original bitmap typefaces from top-to-bottom hexadecimal rows."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
import tempfile, subprocess

PIXELS = """
A 0e11111f111111
B 1e11111e11111e
C 0f10101010100f
D 1e11111111111e
E 1f10101e10101f
F 1f10101e101010
G 0f10101711110e
H 1111111f111111
I 07020202020207
J 0702020212120c
K 11121418141211
L 1010101010101f
M 111b1515111111
N 11191515131111
O 0e11111111110e
P 1e11111e101010
Q 0e11111115120d
R 1e11111e141211
S 0f10100e01011e
T 1f040404040404
U 1111111111110e
V 111111110a0a04
W 1111111515150a
X 11110a040a1111
Y 11110a04040404
Z 1f01020408101f
a 00000e010f110f
b 10101e1111111e
c 00000708080807
d 01010f1111110f
e 00000e111f100f
f 0304040e040404
g 00000f1111110f010e
h 10101e11111111
i 01000101010101
j 010001010101010106
k 0808090a0c0a09
l 02020202020201
m 00003649494949
n 00001e11111111
o 00000e1111110e
p 00001e1111111e1010
q 00000f1111110f0101
r 00000b0c080808
s 00000f100e011e
t 04040f04040403
u 0000111111110f
v 00001111110a04
w 0000111115150a
x 0000110a040a11
y 0000111111110f010e
z 00001f0204081f
0 0e11131519110e
1 02060202020207
2 1e01010e10101f
3 1e01010e01011e
4 02060a121f0202
5 1f10101e01011e
6 0e10101e11110e
7 1f010204080808
8 0e11110e11110e
9 0e11110f01010e
? 0e110102040004
! 01010101010001
. 00000000000001
, 000000000000020204
: 00000100000100
; 0000020000020204
- 0000000f000000
+ 0004041f040400
/ 01010204081010
' 010101
" 050505
# 000a1f0a1f0a00
% 19190204081313
( 01020202020201
) 02010101010102
< 00010204020100
> 00040201020400
= 00000f000f
& 0c12140815120d
* 00040e1f0e04
_ 0000000000001f
@ 3e415d555f403e
[ 03020202020203
] 03010101010103
| 010101010101010101
~ 000008150200
$ 040f140e051e04
^ 04110a
"""
def build(name, weight, grow):
    glyphs = {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}
    metrics = {'.notdef':(500,0), 'space':(350,0)}
    cmap = {32:'space',160:'space'}
    for line in PIXELS.strip().splitlines():
        char, encoded = line.split()
        key = 'g' + str(ord(char))
        pen = TTGlyphPen(None)
        rows = list(bytes.fromhex(encoded))
        width = max(rows).bit_length()
        for j, bits in enumerate(rows):
            for i in range(width):
                if not bits & (1 << (width-i-1)):
                    continue
                x,y = i*100+10,(6-j)*100
                pen.moveTo((x,y))
                pen.lineTo((x,y+100+grow))
                pen.lineTo((x+100+grow,y+100+grow))
                pen.lineTo((x+100+grow,y))
                pen.closePath()
        metrics[key] = (width*100+135+grow,10)
        glyphs[key] = pen.glyph()
        cmap[ord(char)] = key
    for ch, plain in zip('‘’“”–—×', "''\"\"--x"):
        cmap[ord(ch)]=cmap[ord(plain)]
    font = FontBuilder(1100,isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=900, descent=-200)
    font.setupNameTable(dict(familyName=name,styleName='Regular',psName=name,fullName=name))
    font.setupOS2(sTypoAscender=900,sTypoDescender=-200,usWinAscent=900,usWinDescent=200,usWeightClass=weight)
    font.setupPost()
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/f'{name}.ttf'
        font.save(path)
        subprocess.run(['woff2_compress',str(path)],check=True)
        Path(f'assets/{name}.woff2').write_bytes(path.with_suffix('.woff2').read_bytes())

if __name__ == '__main__':
    build('Jam',400,13)
    build('JamBold',700,39)
