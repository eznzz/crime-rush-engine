"""Render review sheets from immutable T1 originals; check each calibrated center is on the body."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "crime-rush-library/vehicles/models"
OUT = ROOT / "artifacts/lighting-front-review"
OUT.mkdir(parents=True, exist_ok=True)
VIEWS = ("front-00", "front-turn-01", "side-90")
COLORS = {"lowBeam": "#e6f7ff", "turnLeft": "#ffc04c", "turnRight": "#ff883d"}

for model in ("t1-master-white", "t1-yaichnitsa"):
    model_dir = BASE / model.removeprefix("t1-")
    config = json.loads((model_dir / "vehicle.json").read_text())
    sheet = Image.new("RGB", (1200, 4 * 550 + 50), "#222830")
    draw = ImageDraw.Draw(sheet)
    draw.text((16, 14), model + " | low/high: pale blue | vehicle L: amber | vehicle R: orange", fill="white")
    for i, view in enumerate(VIEWS):
        src = Image.open(model_dir / "sprites" / ("body-" + view + ".webp")).convert("RGBA")
        assert src.size == (600, 256), (model, view, src.size)
        top = 50 + i * 550
        draw.text((16, top), view + " | original coordinates x,y,w,h | 2x", fill="white")
        preview = Image.new("RGBA", src.size, "#303842")
        preview.alpha_composite(src)
        sheet.paste(preview.convert("RGB").resize((1200, 512), Image.Resampling.NEAREST), (0, top + 22))
        regions = config["lighting"]["views"][view]
        assert regions["lowBeam"] == regions["highBeam"]
        for channel, color in COLORS.items():
            for x, y, w, h in regions[channel]:
                assert 0 <= x < x+w <= 600 and 0 <= y < y+h <= 256
                assert src.getpixel((x+w//2, y+h//2))[3] >= 128, (model, view, channel, (x,y,w,h))
                draw.rectangle((2*x, top+22+2*y, 2*(x+w)-1, top+22+2*(y+h)-1), outline=color, width=1)
    sheet.save(OUT / (model + ".png"))
    print("Front optics review:", model)
