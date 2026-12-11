const assert = require('assert');
const fs = require('fs');
const path = require('path');
const os = require('os');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-merges-'));
process.env.SEASON_FILE = path.join(dir, 'season.json');
process.env.SEASON_ALIASES_FILE = path.join(__dirname, '..', 'config', 'name-merges.json');
const season = require('../server/season');
const at = Date.parse('2026-11-26T11:00:00-07:00');
const pl = (name, points, rounds, gameWin, color) => ({ name, color: color || '#1F7A63', points, rounds, bunco: 1, mini: 2, gameWin });
season.mergeSnapshot({ games: [
  // Nov 26 style: Mom and Connie at the same table; Connie won
  { id: 'A:1', code: 'AAAAAA', gameNo: 1, mode: 'flash', endedAt: at, players: [pl('Mon', 63, 1, false, '#111111'), pl('Connie', 78, 3, true, '#222222'), pl('John', 48, 2, false)] },
  { id: 'B:1', code: 'BBBBBB', gameNo: 1, mode: 'flash', endedAt: at + 1e7, players: [pl('Mon', 97, 3, false), pl('GMA', 67, 3, false), pl('JCT', 116, 6, true)] },
  { id: 'C:1', code: 'CCCCCC', gameNo: 1, mode: 'flash', endedAt: at + 2e7, players: [pl('Granny', 25, 0, false), pl('Justin', 27, 0, false)] },
] });
const st = season.standings(at + 3e7);
const by = Object.fromEntries(st.rows.map((r) => [r.name, r]));
const connie = by.Connie;
assert.ok(connie && !by.Mom && !by.Mon, 'Mom/Mon merged into Connie');
assert.equal(connie.played, 2, 'shared night counts once as played');
assert.equal(connie.games, 1, 'win counted once');
assert.equal(connie.points, 63 + 78 + 97, 'points combined');
assert.equal(connie.rounds, 1 + 3 + 3);
assert.equal(connie.bunco, 3); assert.equal(connie.mini, 6);
// color is whatever that person last played with (existing behavior)
assert.equal(by.Justin.games, 1); assert.equal(by.Justin.played, 2);
assert.equal(by['Granny Lou'].played, 2); assert.equal(by['Granny Lou'].points, 92);
assert.deepEqual(st.rows.map((r) => r.name).sort(), ['Connie', 'Granny Lou', 'John', 'Justin']);
assert.ok(st.nights.every((n) => n.winners.every((w) => ['Connie', 'Justin'].includes(w.name))));
const n = season.names();
assert.deepEqual(n.names.map((x) => x.name), ['Connie', 'Granny Lou', 'John', 'Justin']);
assert.equal(n.names.find((x) => x.name === 'Connie').games, 2);
assert.equal(n.aliases.mon, 'Connie'); assert.equal(n.aliases.gma, 'Granny Lou');
// Two winning aliases in one game: one win, one winner listed
season.mergeSnapshot({ games: [{ id: 'D:1', code: 'DDDDDD', gameNo: 1, mode: 'flash', endedAt: at + 4e7, players: [pl('Connie', 50, 2, true), pl('Mon', 50, 2, true), pl('John', 10, 0, false)] }] });
const st2 = season.standings(at + 5e7);
assert.equal(st2.rows.find((r) => r.name === 'Connie').games, 2, 'tie between two spellings is one win');
assert.equal(st2.nights.find((x) => x.id === 'D:1').winners.length, 1);
console.log('merge tests passed');
