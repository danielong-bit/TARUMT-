"""Convert the original generated target atlas into light WebP surface inputs."""
from pathlib import Path
from PIL import Image
from sys import argv
p = Path(__file__).resolve().parents[1] / 'src' / 'assets'
with Image.open(argv[1]) as orig:
    a = orig.convert('RGB')
    w, h = a.size
    for x, y, name in [(0, 0, 'concrete'), (1, 0, 'clay'), (0, 1, 'road'), (1, 1, 'terrazzo')]:
        x0, y0 = x*w//2+12, y*h//2+12
        x1, y1 = (x+1)*w//2-12, (y+1)*h//2-12
        a.crop((x0,y0,x1,y1)).resize((448,448),Image.Resampling.LANCZOS).save(p/f'v5-{name}.webp',quality=78,method=6)
