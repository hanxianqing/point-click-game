// The Last Light of Gull Rock — game state: one plain object, built fresh per run.
// Flags remember what the player did; the NPCs read them, so their words change.
export const ITEMS = {
  spectacles: { id: 'spectacles', name: 'Spectacles', blurb: "Maren's spectacles, round and smudged." },
  oilCan: { id: 'oilCan', name: 'Oil can', blurb: 'A brass oil can, still half full.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, dry as tinder.' },
  candle: { id: 'candle', name: 'Tallow candle', blurb: 'A stub of tallow candle. Unlit.' },
  pocketWatch: { id: 'pocketWatch', name: 'Pocket watch', blurb: 'Brass, with a gull on the lid. Bram’s.' },
  brassKey: { id: 'brassKey', name: 'Brass key', blurb: 'The key to the lighthouse door.' },
  crankHandle: { id: 'crankHandle', name: 'Crank handle', blurb: 'A crank handle, salt-stained but sound.' },
  litCandle: { id: 'litCandle', name: 'Lit candle', blurb: 'A candle with a small, brave flame.' },
};

export function createState() {
  return {
    screen: 'title', // title | play | ending
    scene: 'cottage',
    // Wren, the player character, walks the cottage floor, the dock boards and the lamp room.
    wren: { x: 640, y: 0, targetX: 640, facing: 1, walking: false, bob: 0 },
    flags: {
      spectaclesFound: false,
      spectaclesGiven: false,
      oilTaken: false,
      matchesTaken: false,
      candleTaken: false,
      watchFound: false,
      watchGiven: false,
      crankTaken: false,
      doorUnlocked: false,
      lampOiled: false,
      crankInstalled: false,
      lampLit: false,
      talkedMaren: false,
      talkedBram: false,
    },
    inventory: [], // item ids, in the order they were picked up
    selected: null, // the item id the player is holding up to use, or null
    dialogue: null, // { speaker, lines, index } while a conversation is open
    toast: '', // one short narration line, shown above the inventory strip
    toastUntil: 0,
    objective: 'Find Maren’s spectacles.',
    startedAt: 0,
    elapsed: 0,
    clicks: 0,
    hover: null, // hotspot or exit id under the mouse, or null
    focus: 0, // keyboard-cycled hotspot index in the current scene
    muted: false,
    time: 0, // seconds since the page loaded, for pulsing and the lamp beam
  };
}

/** The items the player carries, as full records, in pickup order. */
export function carriedItems(state) {
  return state.inventory.map((id) => ITEMS[id]);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** Show a short narration line for a few seconds. */
export function say(state, line, seconds = 4) {
  state.toast = line;
  state.toastUntil = state.time + seconds;
}
