// The local preview starts after Kit's offer. This standalone file only saves in memory.
function fridayPreview() {
  const state = fresh(1);
  Object.assign(state, { day: 1, x: 3400, facing: -1, job: 8, due: 120, film: 16 });
  for (const id of [
    'Seller',
    'Pip',
    'Mrs Pell',
    'gear',
    'met',
    'letter',
    'home',
    'glass',
    'rags',
    'curtains',
    'kit',
    'wipe',
    'flat',
    'offer',
    'bus',
    'wall',
    'dance',
    'water',
    'piano',
  ]) {
    state.flags[id] = true;
  }
  enterGame(state);
  const images = ['bo', 'room', 'water', 'piano', 'bell', 'bed', 'window', 'lamp', 'card'];
  for (const id of images) addPhoto(id, { day: 0, ready: true, flip: id === 'water' });
  g.shown = { Ma: [2], Customer: [5, 6], 'Mrs Pell': [2], Kit: [4] };
  save();
  album();
  topMenu().i = 1;
  press('give');
  topMenu().i = 1;
}
