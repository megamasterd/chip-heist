/* Gully's Chip Heist: the chip shop's stock (brief 6, Rory's rulings on the form, 2 Dec 2026).
   One list: each thing's id, kind, name, one line, price and picture. Prices can be changed here without touching code.
   Rory's pacing: something small every session or two, something big about once a week. Everything is on the shelves
   from day one; the prices do the pacing. Towns have made-up names only: nothing says which city.
   Bought with chips won in the game, never real money. Nothing here leaves the iPad. */
(function () {
  const PRICE = { outfit: 120, move: 250, monster: 400, town: 450 };
  // art: the key for the picture (SHOPART in js/shop-art.js, or the crew's own drawings in art.js)
  const ITEMS = [
    // new monsters for Rampage (Big Nipper wasn't ticked, so it isn't made)
    { id: 'gold', kind: 'monster', name: 'Gordon', line: 'Headbutts buildings flat.' },
    { id: 'haar', kind: 'monster', name: 'The Haar', line: 'A sea fog with teeth.' },
    { id: 'granite', kind: 'monster', name: 'Granite', line: 'A wall that walks.' },
    { id: 'gull', kind: 'monster', name: 'Colossal Gull', line: 'Gully’s big cousin.' },
    // new towns to wreck (made-up names)
    { id: 'harbour', kind: 'town', name: 'The Harbour', line: 'Boats, a lighthouse, a granite quay.', art: 'harbour', landmark: 'the lighthouse' },
    { id: 'prom', kind: 'town', name: 'The Prom', line: 'The beach, the funfair, the big wheel.', art: 'prom', landmark: 'the big wheel' },
    { id: 'street', kind: 'town', name: 'Granite Street', line: 'Grey towers and one very spiky one.', art: 'granite', landmark: 'the spiky tower' },
    { id: 'ground', kind: 'town', name: 'The Ground', line: 'Floodlights. Big stands. No fans, luckily.', art: 'ground', landmark: 'the floodlights' },
    { id: 'castle', kind: 'town', name: 'The Castle', line: 'On a hill. For now.', art: 'castle', landmark: 'the keep' },
    // new power moves: a word right after a slip sets off his chosen one (right first time is always FIRE)
    { id: 'belly', kind: 'move', name: 'Belly flop', line: 'Everything near him goes flat.' },
    { id: 'dive', kind: 'move', name: 'Gull dive-bomb', line: 'Gully calls in the gulls.' },
    { id: 'storm', kind: 'move', name: 'Chip storm', line: 'It rains chips. Hard.' },
    { id: 'charge', kind: 'move', name: 'Goat charge', line: 'Gordon runs the length of the street.' },
    // outfits: hats for Gully, and Gold's bits
    { id: 'h-crown', kind: 'outfit', who: 'gully', piece: 'crown', name: 'Crown', line: 'King of the bins.' },
    { id: 'h-cap', kind: 'outfit', who: 'gully', piece: 'cap', name: 'Flat cap', line: 'Very serious. Very local.' },
    { id: 'h-pirate', kind: 'outfit', who: 'gully', piece: 'pirate', name: 'Pirate hat', line: 'Arr. Chips ahoy.' },
    { id: 'h-bobble', kind: 'outfit', who: 'gully', piece: 'bobble', name: 'Bobble hat', line: 'Warm head. Cool gull.' },
    { id: 'h-hard', kind: 'outfit', who: 'gully', piece: 'hard', name: 'Hard hat', line: 'Safety first. Smashing second.' },
    { id: 'g-crown', kind: 'outfit', who: 'gold', piece: 'crown', name: 'Crown', line: 'He crowned himself.' },
    { id: 'g-cape', kind: 'outfit', who: 'gold', piece: 'cape', name: 'Cape', line: 'He thinks it helps him fly.' },
    { id: 'g-shades', kind: 'outfit', who: 'gold', piece: 'shades', name: 'Shades', line: 'Too cool to headbutt. Nearly.' },
    { id: 'g-scarf', kind: 'outfit', who: 'gold', piece: 'scarf', name: 'Scarf', line: 'For a goat on a rocket.' },
    { id: 'g-bow', kind: 'outfit', who: 'gold', piece: 'bow', name: 'Bow tie', line: 'Smart. Suspiciously smart.' },
  ].map(it => Object.assign({ price: PRICE[it.kind] }, it));

  // what he has from the start (free, always his): the three monsters he plays now, Monster Town, and the four moves
  const START = {
    town: { id: 'monster', kind: 'town', name: 'Monster Town', line: 'Where it all started.', art: 'monster', landmark: 'the town hall' },
    moves: ['Stomp', 'Tail sweep', 'Roar beam', 'Mega'],
  };
  const TABS = [['monster', 'Monsters'], ['town', 'Towns'], ['move', 'Moves'], ['outfit', 'Outfits']];
  // the Boss prize: if he owns everything, chips instead
  const PRIZE_CHIPS = 200;

  window.SHOPDATA = { PRICE, ITEMS, START, TABS, PRIZE_CHIPS, byId: id => ITEMS.find(i => i.id === id) };
})();
