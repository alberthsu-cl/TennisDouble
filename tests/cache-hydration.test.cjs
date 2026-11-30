const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const vm = require('node:vm');

// Run the app's actual hydration and persistence effects with React-style
// deferred state updates and the development-mode double effect invocation.
function runStartup(initialStorage) {
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'App.tsx'), 'utf8');
  const fragment = source.slice(source.indexOf('  // 從 localStorage 載入資料'), source.indexOf('  const updateConstraintSettings'));
  const javascript = ts.transpileModule(`function renderEffects() { ${fragment} }`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const data = new Map(Object.entries(initialStorage));
  const state = { players: [], matches: [], tournamentStarted: false, settings: {}, storageReady: false };
  let pending = {};
  let effects = [];
  const context = {
    localStorage: {
      getItem: key => data.has(key) ? data.get(key) : null,
      setItem: (key, value) => data.set(key, value),
    },
    normalizeGender: value => value,
    RULE_DEFAULTS_VERSION: '2',
    console: { error() {} }, alert() {},
    useEffect: effect => effects.push(effect),
  };
  for (const name of Object.keys(state)) {
    const setter = `set${name[0].toUpperCase()}${name.slice(1)}`;
    context[setter] = value => { pending[name] = value; };
  }
  vm.createContext(context);
  vm.runInContext(javascript, context);
  const render = () => { Object.assign(context, state); effects = []; context.renderEffects(); };
  render();
  const firstEffects = effects;
  firstEffects.forEach(effect => effect());
  firstEffects.forEach(effect => effect());
  Object.assign(state, pending);
  pending = {};
  render();
  effects.forEach(effect => effect());
  return { state, data };
}

test('development-mode startup preserves saved players, matches and settings', () => {
  const players = [{ id: '1', name: 'Player', gender: '女' }];
  const matches = [{ id: 'match-1', status: 'scheduled' }];
  const settings = { tournamentMode: 'internal', playersPerTeam: 10, totalRounds: 3, pointsPerRound: 5,
    gamesPerMatch: 5, point1LevelAConstraint: true, points2To4AgeAscendingConstraint: true,
    point5WomenOrMixedConstraint: true, femaleAgeBonus: 15, enforceRules: true };
  const { data, state } = runStartup({ tennisPlayers: JSON.stringify(players), tennisMatches: JSON.stringify(matches),
    tournamentStarted: 'true', tournamentSettings: JSON.stringify(settings), tournamentRuleDefaultsVersion: '2' });
  assert.deepEqual(JSON.parse(data.get('tennisPlayers')), players);
  assert.deepEqual(JSON.parse(data.get('tennisMatches')), matches);
  assert.equal(data.get('tournamentStarted'), 'true');
  const savedSettings = JSON.parse(data.get('tournamentSettings'));
  assert.equal(savedSettings.point1LevelAConstraint, true);
  assert.equal(savedSettings.points2To4AgeAscendingConstraint, true);
  assert.equal(savedSettings.point5WomenOrMixedConstraint, true);
  assert.equal(state.storageReady, true);
});

test('unreadable saved data is not overwritten on startup', () => {
  const { state, data } = runStartup({ tennisPlayers: '{invalid json', tennisMatches: '[{"id":"keep"}]' });
  assert.equal(state.storageReady, false);
  assert.equal(data.get('tennisPlayers'), '{invalid json');
  assert.equal(data.get('tennisMatches'), '[{"id":"keep"}]');
});
