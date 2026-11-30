const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Load the actual TypeScript scheduler without requiring a separate test runner.
const modules = new Map();
function loadUtility(name) {
  if (modules.has(name)) return modules.get(name).exports;
  const module = { exports: {} };
  modules.set(name, module);
  const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'utils', `${name}.ts`), 'utf8');
  const javascript = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(javascript, {
    module, exports: module.exports, Math, Date,
    console: { log() {}, warn() {}, error() {} },
    require: dependency => loadUtility(dependency.slice(2)),
  });
  return module.exports;
}

const { generateFullSchedule, validateSchedule } = loadUtility('scheduleGenerator');

test('reserves two A-level men when generating the last point first', () => {
  const teams = {};
  for (const [teamIndex, team] of ['甲隊', '乙隊', '丙隊', '丁隊'].entries()) {
    const femaleCount = teamIndex % 2 === 0 ? 1 : 2;
    teams[team] = Array.from({ length: 10 }, (_, index) => ({
      id: `${teamIndex}-${index}`, name: `${teamIndex}-${index}`, team,
      age: 25 + index * 4 + teamIndex, gender: index >= 10 - femaleCount ? '女' : '男',
      skillLevel: index < 2 ? `A${index + 1}` : 'B2', matchesPlayed: 0,
    }));
  }
  for (const ageAscending of [false, true]) {
    for (let iteration = 0; iteration < 100; iteration++) {
      const matches = generateFullSchedule(teams, {
        playersPerTeam: 10, pointsPerRound: 5, totalRounds: 3, minMatchesPerPlayer: 3,
        enforceRules: true, point1LevelAConstraint: true,
        points2To4AgeAscendingConstraint: ageAscending, point5WomenOrMixedConstraint: true,
        femaleAgeBonus: 15, tournamentMode: 'internal',
      });
      assert.equal(matches.length, 30);
      for (const match of matches) {
        for (const [pair, team] of [[match.pair1, match.team1], [match.pair2, match.team2]]) {
          const players = [pair.player1, pair.player2];
          if (match.pointNumber === 1) {
            assert.ok(players.every(player => player.gender === '男' && player.skillLevel.startsWith('A')));
          }
          if (match.pointNumber === 5) {
            const womenRequired = Math.min(2, teams[team].filter(player => player.gender === '女').length);
            assert.equal(players.filter(player => player.gender === '女').length, womenRequired);
          }
        }
      }
      for (let round = 1; round <= 3; round++) {
        const ids = matches.filter(match => match.roundNumber === round).flatMap(match =>
          [match.pair1.player1.id, match.pair1.player2.id, match.pair2.player1.id, match.pair2.player2.id]);
        assert.equal(new Set(ids).size, ids.length);
      }
    }
  }
});

test('relaxes impossible age order while preserving the earlier rules', () => {
  const teams = {};
  for (const [teamIndex, team] of ['甲隊', '乙隊', '丙隊', '丁隊'].entries()) {
    teams[team] = Array.from({ length: 10 }, (_, index) => ({
      id: `${teamIndex}-${index}`, name: `${teamIndex}-${index}`, team,
      age: 40, gender: index >= 8 ? '女' : '男',
      skillLevel: index < 2 ? `A${index + 1}` : 'B2', matchesPlayed: 0,
    }));
  }
  const settings = {
    playersPerTeam: 10, pointsPerRound: 5, totalRounds: 3, minMatchesPerPlayer: 3,
    enforceRules: true, point1LevelAConstraint: true, points2To4AgeAscendingConstraint: true,
    point5WomenOrMixedConstraint: true, femaleAgeBonus: 0, tournamentMode: 'internal',
  };
  const matches = generateFullSchedule(teams, settings);
  assert.equal(matches.length, 30);
  for (const match of matches) {
    for (const pair of [match.pair1, match.pair2]) {
      const players = [pair.player1, pair.player2];
      if (match.pointNumber === 1) assert.ok(players.every(p => p.gender === '男' && p.skillLevel.startsWith('A')));
      if (match.pointNumber === 5) assert.ok(players.every(p => p.gender === '女'));
    }
  }
  for (let round = 1; round <= 3; round++) {
    const ids = matches.filter(match => match.roundNumber === round).flatMap(match =>
      [match.pair1.player1.id, match.pair1.player2.id, match.pair2.player1.id, match.pair2.player2.id]);
    assert.equal(new Set(ids).size, ids.length);
  }
  const warnings = validateSchedule(matches, Object.values(teams).flat(), settings);
  assert.ok(warnings.some(message => message.includes('兩人歲數總和未遞增')));
});

test('does not break the last-point gender rule when no eligible woman exists', () => {
  const teams = {};
  for (const [teamIndex, team] of ['甲隊', '乙隊', '丙隊', '丁隊'].entries()) {
    teams[team] = Array.from({ length: 10 }, (_, index) => ({
      id: `${teamIndex}-${index}`, name: `${teamIndex}-${index}`, team, age: 40,
      gender: teamIndex === 0 || index < 8 ? '男' : '女',
      skillLevel: index < 2 ? `A${index + 1}` : 'B2', matchesPlayed: 0,
    }));
  }
  const matches = generateFullSchedule(teams, {
    playersPerTeam: 10, pointsPerRound: 5, totalRounds: 1, minMatchesPerPlayer: 1,
    enforceRules: true, point1LevelAConstraint: true, points2To4AgeAscendingConstraint: true,
    point5WomenOrMixedConstraint: true, femaleAgeBonus: 0, tournamentMode: 'internal',
  });
  assert.ok(!matches.some(match => match.pointNumber === 5 && (match.team1 === '甲隊' || match.team2 === '甲隊')));
});
