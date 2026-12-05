/* Gully's Chip Heist: the Heist Map's cities (brief 23-31 to 23-36, Rory 3 Dec 2026). One made-up city a school term, six
   districts each, 10 to 12 heists a term (three pin spots a district). The weekly drop tab adds one entry a term:
     id: the city's id (its map is drawn once, in js/heist-map.js, CITY_ART[id])
     name: what he reads on the map
     from: on or before the term's first week's weekOf; a week's city is the last one whose from is on or before the week's weekOf
     districts: each district's id (what a week's heist.district names), its name and its colour on the map
   Each week's own heist is in its words.js, beside weekOf: "heist": {"place": "The chip van", "district": "harbour"}.
   Every place here is made up: nothing says which real city. */
window.GCH_CITIES = [
  {
    "id": "gullhaven", "name": "Gullhaven", "from": "2026-11-30",
    "districts": [
      { "id": "monster", "name": "Monster Town", "colour": "#d9772b" },
      { "id": "castle", "name": "The Castle", "colour": "#8a5cc4" },
      { "id": "ground", "name": "The Ground", "colour": "#4f9a4f" },
      { "id": "granite", "name": "Granite Street", "colour": "#8a93a6" },
      { "id": "prom", "name": "The Prom", "colour": "#2fb3a3" },
      { "id": "harbour", "name": "The Harbour", "colour": "#3f7fd0" }
    ]
  }
];
