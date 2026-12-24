#!/usr/bin/env python3
# The letters on the shop signs: open fonts with Greek in them, cut down to what a sign can say, all in one file that src/world/letters.js opens.
# The fonts are those of Google Fonts, as npm has them. Needs pip install fonttools brotli:
#   mkdir -p data/fonts && cd data/fonts && npm pack @expo-google-fonts/{sofia-sans-extra-condensed,gfs-didot,comfortaa,roboto-slab,advent-pro,m-plus-rounded-1c,mansalva,arima,play,comic-relief,dela-gothic-one}
#   for f in *.tgz; do tar xzf $f --one-top-level; done; cd ../.. && python3 tools/sign-fonts.py data/fonts
# Whoever adds one adds it to src/world/fonts/LICENCES as well.
import glob, io, json, struct, sys
from fontTools import subset
from fontTools.ttLib import TTFont

# in the order of FACES in letters.js
FACES = ['SofiaSansExtraCondensed_800ExtraBold', 'GFSDidot_400Regular', 'Comfortaa_700Bold', 'RobotoSlab_800ExtraBold', 'AdventPro_600SemiBold', 'MPLUSRounded1c_800ExtraBold', 'Mansalva_400Regular', 'Arima_700Bold', 'Play_700Bold', 'ComicRelief_700Bold', 'DelaGothicOne_400Regular']
CHARS = [*range(0x20, 0x7F), 0xA0, 0xAB, 0xB7, 0xBB, 0xE9, *range(0x384, 0x3CF), 0x2013, 0x2018, 0x2019, 0x201C, 0x201D, 0x2026]

parts = []
for name in FACES:
    font = TTFont(glob.glob(f'{sys.argv[1]}/**/{name}.ttf', recursive=True)[0])
    how = subset.Options(layout_features=['kern'], hinting=False, desubroutinize=True, notdef_outline=False, name_IDs=[0, 1, 13, 14], name_languages=['*'], drop_tables=['DSIG', 'STAT', 'GDEF', 'MATH'])
    cut = subset.Subsetter(how)
    cut.populate(unicodes=CHARS)
    cut.subset(font)
    missing = [chr(c) for c in range(0x391, 0x3CA) if c != 0x3A2 and c not in font.getBestCmap()]
    for n in font['name'].names: # some keep their name for the whole font, so a cut one gets another
        if n.nameID == 1: n.string = f'Tarifas sign {len(parts)}'
    font.flavor = 'woff2'
    out = io.BytesIO()
    font.save(out)
    parts.append(out.getvalue())
    print(name, len(parts[-1]), 'missing ' + ''.join(missing) if missing else '')
# how many, how long each is, and then one after the other
with open('src/world/fonts/signs.bin', 'wb') as f:
    f.write(struct.pack(f'<{len(parts) + 1}I', len(parts), *map(len, parts)) + b''.join(parts))
print('together', sum(map(len, parts)))
