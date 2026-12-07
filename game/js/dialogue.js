// The Last Light of Gull Rock — conversations: open a speaker's lines, step through
// them one at a time, close when they run out. The painter draws the box; this file
// owns only the queue.
export function openDialogue(state, speaker, lines) {
  state.dialogue = { speaker, lines, index: 0 };
}

export function dialogueOpen(state) {
  return state.dialogue !== null;
}

export function currentLine(state) {
  if (!state.dialogue) return null;
  return state.dialogue.lines[state.dialogue.index];
}

/** Advance one line; returns true while the conversation is still open. */
export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) {
    state.dialogue = null;
    return false;
  }
  return true;
}

export function closeDialogue(state) {
  state.dialogue = null;
}
