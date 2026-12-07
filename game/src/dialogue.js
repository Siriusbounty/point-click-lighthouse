// The dialogue: what Elias the keeper and Mira the ghost gull say. Both remember what the
// player has already done, so a second visit is never the same line twice.

/**
 * Elias's line when clicked on the cliff. It changes as the night's work advances, and he
 * remembers whether you have already spoken to him.
 */
export function keeperLine(flags) {
  if (flags.lampLit) return 'Look at her go. Forty years, and she still knows the way home.';
  if (flags.doorUnlocked) return 'Up the stairs, then. The lens first — a dirty lens lies to the sea.';
  if (flags.oilTaken && flags.keyTaken) return 'Key and oil. Good hands. The door will open for that key — it always has.';
  if (flags.keyTaken) return 'The key fits the lamp-room door. The oil shed is yours too — take what the night needs.';
  if (flags.talkedKeeper) return 'One last night, then the machines take her. Light her properly, mind — she deserves a proper goodbye.';
  return 'You came for the last lighting? I am Elias — keeper here forty years. Tonight the lamp goes automatic, and I go ashore. And Mira — the gull who drowned off this rock — has kept one last cloth dry for a night like this.';
}

/**
 * Mira's line when clicked on the cliff. The first talk earns the lens cloth she kept dry;
 * later talks remember the gift and the work still undone.
 */
export function gullLine(flags) {
  if (flags.lampLit) return 'She shines, she shines! I can find the harbour again, even dead.';
  if (flags.clothTaken) {
    if (flags.lensClean) return 'The lens is clear now. I can see my own reflection in it — still handsome.';
    return 'The cloth, the lens — wipe her till she sings. Salt lies, you know. It tells ships the rock is further than it is.';
  }
  return 'Caw. I am Mira — I drowned off this rock in \'87 and never left. Take my cloth; I kept it dry forty years for a night like this.';
}

/** What the keeper says the first time the player steps into the lamp room. */
export function lampRoomLine(flags) {
  if (flags.lensClean && flags.oilFilled) return 'Lens clear, tank full. Only the match is missing now. Strike it like you mean it.';
  if (flags.lensClean) return 'The lens is clear. The tank is dry as a bone — fill her from your can.';
  if (flags.oilFilled) return 'Oil is in. But the lens is filmed with salt — wipe it, or the light will lie.';
  return 'There she is. Lens filmed, tank dry, wick cold. Work the chain: cloth, oil, then fire.';
}

/** One-line descriptions for looking at things that are not the puzzle itself. */
export function lookLine(id) {
  if (id === 'tower') return 'White paint, two red bands, one hundred and twelve steps. She has outlasted three storms that took ships.';
  if (id === 'sea') return 'Black water, white teeth. Somewhere out there a freighter is steering by a light that is not lit yet.';
  if (id === 'window') return 'Through the glass: the sea, the storm, and the dark where the beam should be.';
  return '';
}
