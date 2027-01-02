# Guarda as folhas com paleta: mesma imagem, arquivo bem menor.
import glob, os
from PIL import Image
for name in glob.glob(os.path.join(os.path.dirname(__file__), '../../public/assets/monsters/beach/*.png')):
    image = Image.open(name).convert('RGBA')
    colors = image.getcolors(1 << 20)
    solid = [rgba for _, rgba in colors if rgba[3] > 127]
    assert len(solid) < 256, name
    index = {rgba: i + 1 for i, rgba in enumerate(solid)}
    made = Image.new('P', image.size, 0)
    made.putdata([index.get(rgba, 0) for rgba in image.getdata()])
    made.putpalette([0, 0, 0] + [part for rgba in solid for part in rgba[:3]])
    made.save(name, transparency=0, optimize=True)
    print(os.path.basename(name), image.size, os.path.getsize(name))
