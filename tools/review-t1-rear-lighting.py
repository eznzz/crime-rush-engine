"""Rear calibration review on original WebP; no modifications to source images."""
from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "crime-rush-library/vehicles/t1"
OUT = ROOT / "artifacts/lighting-rear-review"
OUT.mkdir(parents=True, exist_ok=True)
VIEWS = ("rear-00",) + tuple(f"rear-turn-{i:02d}" for i in range(1, 6))
COLORS = {"rearRed": "#ff5454", "turnLeft": "#ffd74d", "turnRight": "#ff9b46"}

for model in ("t1-master-white", "t1-yaichnitsa"):
    folder = BASE / model
    config = json.loads((folder / "vehicle.json").read_text())
    sheet = Image.new("RGB", (1200, 6 * 550 + 50), "#222830")
    draw = ImageDraw.Draw(sheet)
    draw.text((16, 14), model + " | red: historical search envelope | L: yellow | R: orange", fill="white")
    for i, view in enumerate(VIEWS):
        src = Image.open(folder / "sprites" / ("body-" + view + ".webp")).convert("RGBA")
        assert src.size == (600, 256), (model, view)
        top = 50 + 550 * i
        draw.text((16, top), view + " | original coordinates | 2x | no light emission", fill="white")
        preview = Image.new("RGBA", src.size, "#303842")
        preview.alpha_composite(src)
        sheet.paste(preview.convert("RGB").resize((1200, 512), Image.Resampling.NEAREST), (0, top+22))
        regions = {"rearRed": config["views"][view]["brakes"], **config["lighting"]["views"][view]}
        for key, color in COLORS.items():
            for x, y, w, h in regions[key]:
                assert 0 <= x < x+w <= 600 and 0 <= y < y+h <= 256
                if key != "rearRed":
                    assert src.getpixel((x+w//2, y+h//2))[3] >= 128, (model, view, key)
                draw.rectangle((2*x, top+22+2*y, 2*(x+w)-1, top+22+2*(y+h)-1), outline=color, width=1)
    sheet.save(OUT / (model + ".png"))
    print("Rear optics review:", model)
