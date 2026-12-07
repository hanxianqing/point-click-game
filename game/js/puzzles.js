// The Last Light of Gull Rock — the puzzles: what happens when Wren walks to a
// hotspot, uses an object on one, gives one to an NPC, or combines two objects.
// Every branch answers in the story's own words, and every solved step updates the
// objective so the player always knows what the lamp still needs.
import { EXAMINE, bramLines, marenLines } from './scenes.js';
import { giveItem, hasItem, say, takeItem } from './state.js';
import { advanceDialogue, dialogueOpen, openDialogue } from './dialogue.js';

/** The objective line, from the flags: the next thing the lamp needs. */
export function refreshObjective(state) {
  const f = state.flags;
  if (f.lampLit) state.objective = 'The light is lit. Gull Rock is safe tonight.';
  else if (f.spectaclesGiven && f.watchGiven) state.objective = 'Oil the lamp, fit the crank, and light it.';
  else if (f.spectaclesGiven) state.objective = 'Find Bram’s pocket watch — and oil and a light for the lamp.';
  else state.objective = 'Find Maren’s spectacles.';
}

/** Walk to a hotspot or NPC, then do its thing. Called by main.js on arrival. */
export function interact(state, target) {
  const f = state.flags;
  if (target.kind === 'npc') {
    if (target.id === 'maren') {
      f.talkedMaren = true;
      openDialogue(state, 'Maren, the keeper', marenLines(state));
    } else if (target.id === 'bram') {
      f.talkedBram = true;
      openDialogue(state, 'Bram, the sailor', bramLines(state));
    }
    refreshObjective(state);
    return;
  }
  if (target.kind === 'exit') {
    if (target.locked && !f.doorUnlocked) {
      say(state, 'The lighthouse door is locked. The brass key must be somewhere in the cottage.');
      return;
    }
    changeScene(state, target.scene);
    return;
  }
  // Hotspots, by scene.
  const scene = state.scene;
  if (scene === 'cottage') cottageHotspot(state, target.id);
  else if (scene === 'dock') dockHotspot(state, target.id);
  else if (scene === 'lampRoom') lampRoomHotspot(state, target.id);
  refreshObjective(state);
}

function cottageHotspot(state, id) {
  const f = state.flags;
  if (id === 'bookshelf') {
    if (!f.spectaclesFound) {
      f.spectaclesFound = true;
      giveItem(state, 'spectacles');
      say(state, 'Found them — Maren’s spectacles, tucked behind the tide table.');
    } else say(state, EXAMINE.cottage.bookshelf);
    return;
  }
  if (id === 'armchair') {
    if (!f.watchFound) {
      f.watchFound = true;
      giveItem(state, 'pocketWatch');
      say(state, 'Under the cushion: a brass pocket watch, a gull engraved on its lid. Bram’s, surely.');
    } else say(state, 'The armchair sighs. Nothing else is hiding under the cushion.');
    return;
  }
  if (id === 'drawer') {
    if (!f.matchesTaken || !f.candleTaken) {
      if (!f.matchesTaken) { f.matchesTaken = true; giveItem(state, 'matches'); }
      if (!f.candleTaken) { f.candleTaken = true; giveItem(state, 'candle'); }
      say(state, 'Matches and a tallow candle, tucked in the drawer beside the string.');
    } else say(state, 'Only string left in the drawer, coiled like a sleeping snake.');
    return;
  }
  if (id === 'shelf') {
    if (!f.oilTaken) {
      f.oilTaken = true;
      giveItem(state, 'oilCan');
      say(state, 'The brass oil can, half full. Heavy with promise.');
    } else say(state, EXAMINE.cottage.shelf);
    return;
  }
  say(state, EXAMINE.cottage[id] ?? 'Nothing more to see here.');
}

function dockHotspot(state, id) {
  say(state, EXAMINE.dock[id] ?? 'Nothing more to see here.');
}

function lampRoomHotspot(state, id) {
  const f = state.flags;
  if (id === 'lamp') {
    if (f.lampLit) {
      say(state, 'The great lamp burns, and its beam walks the bay like a slow, golden finger.');
    } else if (!f.lampOiled) {
      say(state, 'The great lamp, cold and dark. Its reservoir is dry as a bone — it needs oil.');
    } else if (!f.crankInstalled) {
      say(state, 'The lamp is oiled, but the wick sits too low. The crank has no handle.');
    } else {
      say(state, 'The lamp is oiled and the wick is raised. It only wants a flame now.');
    }
    return;
  }
  if (id === 'crank') {
    if (!f.crankInstalled) say(state, 'The crank that raises the wick. Its handle is missing — the socket gapes empty.');
    else say(state, 'The crank is fitted, and the wick stands tall and ready.');
    return;
  }
  if (id === 'logbook') {
    if (f.lampLit) say(state, 'Wren adds a line to the logbook: “Light restored. The bay is safe tonight.”');
    else say(state, EXAMINE.lampRoom.logbook);
    return;
  }
  say(state, EXAMINE.lampRoom[id] ?? 'Nothing more to see here.');
}

/** Use a carried item on a hotspot or an NPC. */
export function useItemOn(state, itemId, target) {
  const f = state.flags;
  if (target.kind === 'npc') {
    if (target.id === 'maren' && itemId === 'spectacles') {
      takeItem(state, 'spectacles');
      f.spectaclesGiven = true;
      giveItem(state, 'brassKey');
      openDialogue(state, 'Maren, the keeper', [
        'Maren: My spectacles! Oh, Wren — the whole room just came back into focus.',
        'Maren: Take the brass key. The lighthouse door sticks, and the lamp needs oil and a flame.',
        'Maren: The oil can’s on the shelf, matches in the drawer. Light it before the tide turns, child.',
      ]);
      refreshObjective(state);
      return true;
    }
    if (target.id === 'bram' && itemId === 'pocketWatch') {
      takeItem(state, 'pocketWatch');
      f.watchGiven = true;
      f.crankTaken = true;
      giveItem(state, 'crankHandle');
      openDialogue(state, 'Bram, the sailor', [
        'Bram: That’s her! Brass, gull on the lid — my watch, safe and sound.',
        'Bram: Here, take this crank handle. I borrowed it for my winch and never brought it back.',
        'Bram: The lamp’s crank is missing its handle, last I heard. Go light that lamp, Wren.',
      ]);
      refreshObjective(state);
      return true;
    }
    say(state, 'They have no use for that.');
    return false;
  }
  if (target.kind === 'exit' && target.id === 'toLighthouse' && itemId === 'brassKey') {
    f.doorUnlocked = true;
    takeItem(state, 'brassKey');
    say(state, 'The brass key turns with a rusty groan. The lighthouse door stands open.');
    refreshObjective(state);
    return true;
  }
  if (target.kind === 'hotspot' && state.scene === 'lampRoom') {
    if (target.id === 'lamp' && itemId === 'oilCan') {
      if (f.lampOiled) { say(state, 'The reservoir is already full.'); return false; }
      f.lampOiled = true;
      takeItem(state, 'oilCan');
      say(state, 'You pour the oil in, slow and steady. The reservoir glugs, then settles, full.');
      refreshObjective(state);
      return true;
    }
    if (target.id === 'crank' && itemId === 'crankHandle') {
      if (f.crankInstalled) { say(state, 'The crank already has its handle.'); return false; }
      f.crankInstalled = true;
      takeItem(state, 'crankHandle');
      say(state, 'The handle slots home with a click. You wind, and the wick rises like a small sun coming up.');
      refreshObjective(state);
      return true;
    }
    if (target.id === 'lamp' && itemId === 'litCandle') {
      if (!f.lampOiled) { say(state, 'The lamp is dry — a flame would catch nothing. It needs oil first.'); return false; }
      if (!f.crankInstalled) { say(state, 'The wick sits too low for the flame to catch. The crank needs its handle.'); return false; }
      f.lampLit = true;
      takeItem(state, 'litCandle');
      state.screen = 'ending';
      refreshObjective(state);
      return true;
    }
  }
  say(state, 'That does nothing here.');
  return false;
}

/** Combine two carried items. The one real combination: matches + candle. */
export function combineItems(state, firstId, secondId) {
  const pair = [firstId, secondId].sort().join('+');
  if (pair === 'candle+matches') {
    takeItem(state, 'candle');
    takeItem(state, 'matches');
    giveItem(state, 'litCandle');
    say(state, 'You strike a match — it flares — and light the candle. A small, brave flame.');
    return true;
  }
  say(state, 'Those two do not belong together.');
  return false;
}

/** Move Wren to another scene, stepping in through its door. */
export function changeScene(state, sceneId) {
  state.scene = sceneId;
  state.dialogue = null;
  state.selected = null;
  const entryX = sceneId === 'cottage' ? 1150 : sceneId === 'dock' ? 130 : 200;
  state.wren.x = entryX;
  state.wren.targetX = entryX;
  state.wren.walking = false;
  refreshObjective(state);
}

/** Advance a conversation, or close it. Used by clicks and keys alike. */
export function pressContinue(state) {
  if (dialogueOpen(state)) advanceDialogue(state);
}
