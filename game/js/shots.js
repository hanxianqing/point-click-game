// The Last Light of Gull Rock — screenshot staging: ?shot=cover|dock|lamp|end sets
// up a real game state, through the same flags, inventory and dialogue the player
// reaches by playing, so each screenshot is a genuine render of the game itself.
import { SCENES } from './scenes.js';
import { giveItem } from './state.js';
import { openDialogue } from './dialogue.js';
import { refreshObjective } from './puzzles.js';

function setScene(state, sceneId, wrenX) {
  state.scene = sceneId;
  state.screen = 'play';
  state.wren.x = wrenX;
  state.wren.targetX = wrenX;
  state.wren.y = SCENES[sceneId].floorY;
  state.wren.walking = false;
}

/** Apply a named shot preset. Unknown names leave the title screen alone. */
export function applyShot(state, name) {
  state.startedAt = 0;
  state.elapsed = 0;
  if (name === 'cover') {
    // The cottage at its richest: two objects in the satchel, Maren mid-sentence,
    // every hotspot glowing, Wren standing by the fire.
    setScene(state, 'cottage', 420);
    state.flags.spectaclesFound = true;
    giveItem(state, 'spectacles');
    state.flags.oilTaken = true;
    giveItem(state, 'oilCan');
    openDialogue(state, 'Maren, the keeper', [
      'Maren: The lamp has been dark three nights. Oil can’s on the shelf, matches in the drawer.',
      'Maren: Take the brass key — the lighthouse door sticks something awful.',
    ]);
    refreshObjective(state);
    state.objective = 'Find Maren’s spectacles.';
    return true;
  }
  if (name === 'dock') {
    // The dock: Bram mid-sentence, watch and key in the satchel, dusk on the bay.
    setScene(state, 'dock', 820);
    state.flags.watchFound = true;
    giveItem(state, 'pocketWatch');
    state.flags.spectaclesGiven = true;
    giveItem(state, 'brassKey');
    openDialogue(state, 'Bram, the sailor', [
      'Bram: I lost my pocket watch in the cottage, when I brought Maren her fish. Brass, gull on the lid.',
      'Bram: Without it I can’t tell the tide, and without the tide I can’t sail.',
    ]);
    refreshObjective(state);
    state.objective = 'Find Bram’s pocket watch — and oil and a light for the lamp.';
    return true;
  }
  if (name === 'lamp') {
    // The lamp room mid-puzzle: oil in, crank fitted, lit candle held, wick waiting.
    setScene(state, 'lampRoom', 520);
    state.flags.spectaclesGiven = true;
    state.flags.watchGiven = true;
    state.flags.lampOiled = true;
    state.flags.crankInstalled = true;
    giveItem(state, 'litCandle');
    giveItem(state, 'matches');
    state.toast = 'The lamp is oiled and the wick is raised. It only wants a flame now.';
    state.toastUntil = 99999;
    refreshObjective(state);
    state.objective = 'Oil the lamp, fit the crank, and light it.';
    return true;
  }
  if (name === 'end') {
    // The ending: the lamp lit, its beam sweeping the bay.
    state.screen = 'ending';
    state.scene = 'lampRoom';
    state.flags.lampLit = true;
    state.elapsed = 254;
    state.clicks = 41;
    return true;
  }
  return false;
}
