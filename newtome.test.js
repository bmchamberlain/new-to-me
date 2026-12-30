const { test } = require('node:test');
const assert = require('node:assert');
const { NewToMe: N } = require('./newtome.js');

const me = 2, pal = 3;
const play = (gameRefId, playDate, who = [me], extra = {}, flag = false) =>
  ({ gameRefId, playDate: playDate + ' 19:00:00', playerScores: who.map(playerRefId => ({ playerRefId, newPlayer: flag })), ...extra });
const data = plays => ({ players: [{ id: me }, { id: pal }], plays, games: [
  { id: 1, name: 'Old', bggId: 10 }, { id: 2, name: 'New', bggId: 20 }, { id: 3, name: 'Old second copy', bggId: 10 },
  { id: 4, name: 'Exp', bggId: 40, isExpansion: 1, isBaseGame: 0 }, { id: 5, name: 'Both', bggId: 50, isExpansion: 1, isBaseGame: 1 },
  { id: 6, name: 'Homemade', bggId: 0, uuid: 'x' }, { id: 7, name: 'Homemade 2', bggId: 0, uuid: 'y' }] });
const names = (plays, ...a) => N.newIn(N.summarize(data(plays), me), 2026, ...a).map(g => g.name);

test('a game played in an earlier year is not new', () =>
  assert.deepEqual(names([play(1, '2025-12-31'), play(1, '2026-01-02'), play(2, '2026-01-01')]), ['New']));
test('an earlier play under a second copy counts', () =>
  assert.deepEqual(names([play(3, '2019-05-05'), play(1, '2026-01-02')]), []));
test('plays I was not in are ignored, both as history and as new', () =>
  assert.deepEqual(names([play(1, '2024-01-01', [pal]), play(1, '2026-01-02'), play(2, '2026-03-03', [pal])]), ['Old']));
test('a later year does not make a game new', () =>
  assert.deepEqual(names([play(1, '2027-01-01')]), []));
test('expansions are optional; base-and-expansion games always show', () => {
  const p = [play(4, '2026-01-01'), play(5, '2026-01-02')];
  assert.deepEqual(names(p), ['Both']);
  assert.deepEqual(names(p, 'history', true), ['Exp', 'Both']);
});
test('expansions attached to a play count', () =>
  assert.deepEqual(names([play(1, '2025-01-01', [me], { expansionPlays: [{ gameRefId: 4 }] }), play(4, '2026-01-01')], 'history', true), []));
test('games without a BGG id stay separate', () =>
  assert.deepEqual(names([play(6, '2025-01-01'), play(7, '2026-01-01')]), ['Homemade 2']));
test('flag and either methods', () => {
  const p = [play(1, '2020-01-01'), play(1, '2026-01-01', [me], {}, true), play(2, '2026-02-02')];
  assert.deepEqual(names(p, 'flag'), ['Old']);
  assert.deepEqual(names(p, 'history'), ['New']);
  assert.deepEqual(names(p, 'either').sort(), ['New', 'Old']);
});
test('single-play files and other JSON are rejected', () => assert.throws(() => N.summarize({ plays: [] }, me)));
