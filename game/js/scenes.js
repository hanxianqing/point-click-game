// The Last Light of Gull Rock — the three scenes: where everything sits, what it
// says when examined, and what Maren and Bram say. The puzzles read the flags in
// state.js, so the same hotspot answers differently once the player has acted.
export const SCENES = {
  cottage: {
    id: 'cottage',
    title: "The Keeper's Cottage",
    floorY: 566,
    // Wren walks this stretch of floor; hotspots stand on it.
    walkMin: 130,
    walkMax: 1150,
    npcs: [
      {
        id: 'maren',
        kind: 'maren',
        x: 300,
        y: 566,
        name: 'Maren, the keeper',
        label: 'Talk to Maren',
      },
    ],
    hotspots: [
      { id: 'fireplace', x: 130, y: 420, r: 62, label: 'Fireplace', verb: 'Warm your hands' },
      { id: 'bookshelf', x: 560, y: 330, r: 58, label: 'Bookshelf', verb: 'Search the bookshelf' },
      { id: 'armchair', x: 830, y: 470, r: 58, label: 'Armchair', verb: 'Look under the cushion' },
      { id: 'drawer', x: 1010, y: 430, r: 52, label: 'Drawer', verb: 'Open the drawer' },
      { id: 'shelf', x: 1130, y: 300, r: 50, label: 'Shelf', verb: 'Take the oil can' },
      { id: 'window', x: 755, y: 215, r: 46, label: 'Window', verb: 'Look out at the sea' },
    ],
    exits: [
      { id: 'toDock', x: 1215, y: 400, label: 'Out to the dock', scene: 'dock' },
    ],
  },
  dock: {
    id: 'dock',
    title: 'The Dock',
    floorY: 560,
    walkMin: 130,
    walkMax: 1150,
    npcs: [
      {
        id: 'bram',
        kind: 'bram',
        x: 950,
        y: 560,
        name: 'Bram, the sailor',
        label: 'Talk to Bram',
      },
    ],
    hotspots: [
      { id: 'rowboat', x: 220, y: 480, r: 64, label: 'Rowboat', verb: 'Look at the rowboat' },
      { id: 'crates', x: 430, y: 500, r: 56, label: 'Crates', verb: 'Search the crates' },
      { id: 'net', x: 620, y: 500, r: 56, label: 'Fishing net', verb: 'Look at the net' },
      { id: 'lanternPost', x: 780, y: 400, r: 50, label: 'Lantern post', verb: 'Look at the lantern' },
      { id: 'gulls', x: 1080, y: 240, r: 48, label: 'Gulls', verb: 'Watch the gulls' },
    ],
    exits: [
      { id: 'toCottage', x: 60, y: 400, label: 'Back to the cottage', scene: 'cottage' },
      { id: 'toLighthouse', x: 1215, y: 400, label: 'To the lighthouse', scene: 'lampRoom', locked: true },
    ],
  },
  lampRoom: {
    id: 'lampRoom',
    title: 'The Lamp Room',
    floorY: 570,
    walkMin: 220,
    walkMax: 1080,
    npcs: [],
    hotspots: [
      { id: 'lamp', x: 640, y: 330, r: 90, label: 'The great lamp', verb: 'Look at the great lamp' },
      { id: 'crank', x: 420, y: 500, r: 56, label: 'Crank', verb: 'Look at the crank' },
      { id: 'lens', x: 860, y: 380, r: 54, label: 'Lens', verb: 'Look at the lens' },
      { id: 'logbook', x: 1020, y: 510, r: 50, label: 'Logbook', verb: 'Read the logbook' },
      { id: 'seaWindow', x: 180, y: 300, r: 52, label: 'Sea window', verb: 'Look out to sea' },
    ],
    exits: [
      { id: 'toDock', x: 60, y: 420, label: 'Down to the dock', scene: 'dock' },
    ],
  },
};

/** Every hotspot's examine line, in the state it is met in. */
export const EXAMINE = {
  cottage: {
    fireplace: 'A peat fire crackles in the hearth. Maren has kept it burning for forty years.',
    bookshelf: 'Salt-warped books, a tide table, and — there! — something round glinting between the spines.',
    armchair: 'Maren’s armchair, worn to the shape of her. Something hard is wedged under the cushion.',
    drawer: 'The drawer sticks, then gives. Matches, a stub of tallow candle, and string.',
    shelf: 'Jars of pickled samphire, a tin of tea, and a brass oil can, half full.',
    window: 'Dusk is coming down on the bay. Somewhere out there, ships are feeling for the rocks.',
  },
  dock: {
    rowboat: 'Bram’s rowboat, the Gullwing, bobs at its rope. Its paint is peeling, but it is sound.',
    crates: 'Crates of salt fish and rope, stamped for the mainland ferry that never came today.',
    net: 'A net, mended a hundred times. Bram mends it the way other men pray.',
    lanternPost: 'The dock lantern is dark too. Its glass is sooty; nobody has lit it in days.',
    gulls: 'Gulls wheel over the harbour, crying at the dark the way gulls do.',
  },
  lampRoom: {
    lamp: 'The great lamp, cold and dark. Its reservoir is dry as a bone, and the wick sits low.',
    crank: 'The crank that raises the wick. Its handle is missing — the square socket gapes empty.',
    lens: 'The great lens, fogged with salt. When the lamp burns, this glass throws it twenty miles.',
    logbook: 'The logbook, in Maren’s hand: “Three nights dark. The wick is low. God keep the ships.”',
    seaWindow: 'From up here the whole bay is a dark plate, waiting for a light to answer it.',
  },
};

/** What Maren says. Her words change once Wren has helped her — she remembers. */
export function marenLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      'Maren: Look at it burn, child. The whole sea can see us again.',
      'Maren: Your grandmother kept this light, and her mother before her. Tonight, it is yours.',
      'Maren: Stay for tea when the tide turns. You have earned the warm chair.',
    ];
  }
  if (f.spectaclesGiven) {
    return [
      'Maren: There they are! I can see your face again, Wren. You have your grandmother’s chin.',
      'Maren: The lamp has been dark three nights. Oil can’s on the shelf, matches in the drawer.',
      'Maren: Take the brass key — the lighthouse door sticks something awful. Light it before the tide turns.',
      'Maren: And if a sailor named Bram is moping on the dock, he lost something in my cottage. He will know.',
    ];
  }
  return [
    'Maren: Wren? Is that you, child? My eyes have gone the way of the lamp — dark.',
    'Maren: My spectacles are somewhere on that bookshelf, if your young eyes can find them.',
    'Maren: Find them, and I will tell you what the lamp needs. An old keeper still knows her light.',
  ];
}

/** What Bram says. He remembers a returned watch, and a lit lamp. */
export function bramLines(state) {
  const f = state.flags;
  if (f.lampLit) {
    return [
      'Bram: There’s the light! The whole bay just exhaled, Wren.',
      'Bram: I’ll tell them in town it was you. And I’ll sail by it tonight, safe as houses.',
    ];
  }
  if (f.watchGiven) {
    return [
      'Bram: That’s her! My watch — brass, with the gull on the lid. You found her.',
      'Bram: Here — take this crank handle. I borrowed it to fix my winch and never brought it back.',
      'Bram: The lamp’s crank is missing its handle, last I heard. Go on, light that lamp.',
    ];
  }
  return [
    'Bram: Evening, Wren. Come to stare at the dark like the rest of us?',
    'Bram: I lost my pocket watch in the cottage, when I brought Maren her fish. Brass, gull on the lid.',
    'Bram: Without it I can’t tell the tide, and without the tide I can’t sail. It’s somewhere in there.',
  ];
}
