// Canonical reference identities, labels and compatibility aliases.
window.CrimeRushSpriteRegistry={
  "schemaVersion": 1,
  "referenceVehicle": "yaichnitsa",
  "defaultVehicle": "sputnik",
  "defaultCharacter": "governor",
  "defaultGarageVehicle": "pobeditel",
  "pairs": [
    {
      "character": "governor",
      "characterName": "Губернатор",
      "vehicle": "pobeditel",
      "vehicleName": "Победитель"
    },
    {
      "character": "tosha",
      "characterName": "Тоша",
      "vehicle": "sputnik",
      "vehicleName": "Спутник"
    },
    {
      "character": "schoolboy",
      "characterName": "Школьник",
      "vehicle": "yaichnitsa",
      "vehicleName": "Яичница"
    },
    {
      "character": "alex",
      "characterName": "Алекс",
      "vehicle": "vasilek",
      "vehicleName": "Василёк"
    }
  ],
  "characters": {
  "fuelman": {
    "label": "Fuelman",
    "legacyId": "fuelman"
  },
  "no-face": {
    "label": "No-Face",
    "legacyId": "no-face"
  },

  "alex-vo": {
    "label": "Алекс VO",
    "legacyId": "alex-vo"
  },
  "danzel": {
    "label": "Данзел",
    "legacyId": "danzel"
  },
  "gorry": {
    "label": "Горри",
    "legacyId": "gorry"
  },
  "jaffrey": {
    "label": "Джаффри",
    "legacyId": "jaffrey"
  },
  "medjick": {
    "label": "Меджик",
    "legacyId": "medjick"
  },
  "muscle-bob": {
    "label": "Масл Боб",
    "legacyId": "muscle-bob"
  },
  "oldie": {
    "label": "Олди",
    "legacyId": "oldie"
  },
  "juls": {
    "label": "Джулс",
    "legacyId": "juls"
  },
  "traffic-police": {
    "label": "ДПС",
    "legacyId": "traffic-police"
  },
  "traffic-police-2": {
    "label": "ДПС 2",
    "legacyId": "traffic-police-2"
  },
  "volodya": {
    "label": "Володя",
    "legacyId": "volodya"
  },
    "governor": {
      "label": "Губернатор",
      "legacyId": "gubernator"
    },
    "tosha": {
      "label": "Тоша",
      "legacyId": "tosha08"
    },
    "schoolboy": {
      "label": "Школьник",
      "legacyId": "schoolboy"
    },
    "alex": {
      "label": "Алекс",
      "legacyId": "alex-tan"
    }
  },
  "vehicles": {
    "pobeditel": {
      "label": "Победитель",
      "legacyId": "pobeditel01"
    },
    "sputnik": {
      "label": "Спутник",
      "legacyId": "sputnik08"
    },
    "yaichnitsa": {
      "label": "Яичница",
      "legacyId": "schoolboy-vaz-01"
    },
    "vasilek": {
      "label": "Василёк",
      "legacyId": "vaz03-tan"
    }
  },
  "traffic": {
    "traffic-01": {
      "label": "Трафик 1"
    },
    "traffic-02": {
      "label": "Трафик 2"
    }
  }
};

// Shared identity lookup for current IDs and historical persisted selections.
// Read the live registry: extended-roster may register compatibility vehicles later.
window.CrimeRushSpriteIdentity=Object.freeze({
 canonicalId(kind,id){
  const registry=window.CrimeRushSpriteRegistry;
  if(!['characters','vehicles','traffic'].includes(kind)||typeof id!=='string')return null;
  const entries=registry[kind];
  if(Object.hasOwn(entries,id))return id;
  return Object.keys(entries).find(key=>entries[key].legacyId===id)??null;
 },
 label(kind,id){
  const key=this.canonicalId(kind,id);
  return key===null?id:window.CrimeRushSpriteRegistry[kind][key].label||key;
 }
});
