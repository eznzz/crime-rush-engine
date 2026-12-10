window.CrimeRushGarageConfig=Object.freeze({
  "id": "garage",
  "kind": "interior",
  "title": "Гараж",
  "enabled": true,
  "entry": "modules/garage/index.html",
  "width": 864,
  "height": 486,
  "background": "../crime-rush-library/assets/webp/garage/open-garage.webp?v=1",
  "defaults": {
    "bgBright": "71",
    "bgContrast": "117",
    "bgSat": "100",
    "bgWarm": "0",
    "bgNight": "16",
    "manBright": "100",
    "manContrast": "100",
    "manSat": "100",
    "manWarm": "0",
    "manNight": "0",
    "carBright": "69",
    "carContrast": "140",
    "carSat": "100",
    "carWarm": "0",
    "carNight": "0",
    "pose": "man-side"
  },
  // Native garage geometry is shared with the published Scene Lab preset.
  "nativeActors": Object.freeze(Object.fromEntries(window.CrimeRushScenePresets.presets.find(p=>p.id==="garage").actors.map(a=>[a.id,Object.freeze({...a})]))),
  "actors": {
    "car": {
      "x": 473,
      "y": 416,
      "scale": 0.81
    },
    "character": {
      "x": 218,
      "y": 418,
      "scale": 1
    }
  }
});
