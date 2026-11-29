"""Visual review of side repeater candidates, using immutable original pixels."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "crime-rush-library/vehicles/t1"
OUT = ROOT / "artifacts/lighting-side-review"
OUT.mkdir(parents=True, exist_ok=True)
VIEWS = ("side-90", "front-00", "front-turn-01", "front-turn-02",
         "rear-turn-01", "rear-turn-02", "rear-turn-03", "rear-turn-04", "rear-turn-05")
COLORS = {"turnLeft": "#ffdc65", "turnRight": "#ff9346"}

for model in ("t1-master-white", "t1-yaichnitsa"):
    folder = BASE / model
    config = json.loads((folder / "vehicle.json").read_text())
    sheet = Image.new("RGB", (1200, 50 + len(VIEWS)*260), "#222830")
    draw = ImageDraw.Draw(sheet)
    draw.text((16, 14), model + " | candidate side repeaters | L: yellow | R: orange | detail 4x", fill="white")
    count = 0
    for i, view in enumerate(VIEWS):
        src = Image.open(folder / "sprites" / ("body-" + view + ".webp")).convert("RGBA")
        assert src.size == (600, 256), (model, view)
        top = 50 + i*260
        preview = Image.new("RGBA", src.size, "#303842")
        preview.alpha_composite(src)
        sheet.paste(preview.convert("RGB"), (0, top))
        v = config["lighting"]["views"][view]
        base = 0 if view == "side-90" else 1
        items = [(k, b) for k in COLORS for b in v[k][base:]]
        draw.text((620, top+8), view + (" | review candidate" if items else " | unresolved / not marked"), fill="white")
        for j, (key, (x,y,w,h)) in enumerate(items):
            count += 1
            assert 0 <= x < x+w <= 600 and 0 <= y < y+h <= 256
            # Require an opaque source pixel inside the candidate, not a guessed silhouette.
            assert any(src.getpixel((u,vv))[3] >= 128 for vv in range(y,y+h) for u in range(x,x+w)), (model,view,key)
            color = COLORS[key]
            draw.rectangle((x,top+y,x+w-1,top+y+h-1), outline=color)
            cx,cy=x+w//2,y+h//2
            left=max(0,min(600-60,cx-30))
            upper=max(0,min(256-44,cy-22))
            dx=620+j*280
            dy=top+42
            crop=preview.crop((left,upper,left+60,upper+44)).convert("RGB").resize((240,176),Image.Resampling.NEAREST)
            sheet.paste(crop,(dx,dy))
            draw.rectangle((dx+4*(x-left),dy+4*(y-upper),dx+4*(x+w-left)-1,dy+4*(y+h-upper)-1),outline=color,width=2)
            draw.text((dx,dy+182), f"{key}: {x},{y},{w},{h}",fill=color)
    assert count == (9 if model == "t1-master-white" else 6), (model,count)
    sheet.save(OUT / (model + ".png"))
    print("Side repeater review:",model,count)
