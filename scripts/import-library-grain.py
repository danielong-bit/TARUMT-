"""Derive the offline 96x96 texture lookup. Pillow optional, not needed for play."""
import base64
import hashlib
import sys
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1])
assert hashlib.sha1(src.read_bytes()).hexdigest()=="41787c7592fb79cf7a12063a83a377597ce6a11a"
img=Image.open(src).convert("L").resize((96,96),Image.Resampling.LANCZOS)
dest=Path(__file__).resolve().parent.parent/"src"/"library-concrete-grain.mjs"
dest.write_text("// Concrete Floor 02 bump, Rob Tuytel / Poly Haven, CC0.\n"
    "export const grainSide=96;\nexport const grainBase64='"+base64.b64encode(img.tobytes()).decode()+"';\n")
