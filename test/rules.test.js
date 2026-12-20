import test from 'node:test';
import assert from 'node:assert/strict';
import {Game, fresh, foods, recipes, dist, sum, spots, cost, capacity, maxLife, ready, target} from '../src/game.js';

function create(state = {}, seed = 12345) {
  const random = () => ((seed = (16807 * seed) % 2147483647) - 1) / 2147483646;
  return new Game({...fresh(), ...state}, random);
}

// Isolated tests position the player in reach of an interaction.
// The full campaign below uses only movement and the regular action API.
function standBy(g, spot) {
  Object.assign(g.p, {x: spot.x, z: spot.z + 1.25});
}

function startNight(state) {
  const g = create(state);
  standBy(g, spots.bell);
  assert.ok(g.night());
  return g;
}

test('all ingredient pairs work in either order and reveal only on sale or consumption', () => {
  const discovered = new Set();
  for (let a = 0; a < foods.length; a++) {
    for (let b = a; b < foods.length; b++) {
      const g = create({store: foods.map(() => 4)});
      const s = g.s;
      assert.ok(g.cook(a, b));
      const id = s.food;
      discovered.add(id);
      assert.equal(sum(s.store), 14);
      assert.deepEqual(s.known, []);
      assert.equal(g.cook(b, a), false);
      assert.equal(sum(s.store), 14);
      assert.ok(g.serve());
      assert.deepEqual(s.known, [id]);
      assert.equal(s.coins, recipes[id].price);
      assert.equal(s.buff, -1);
      assert.ok(g.cook(b, a));
      assert.equal(s.food, id);
      assert.ok(g.serve(true));
      assert.deepEqual(s.known, [id]);
      assert.equal(s.coins, recipes[id].price);
      assert.equal(s.buff, recipes[id].buff);
      assert.equal(g.p.hp, maxLife(s));
      assert.equal(g.serve(), false);
    }
  }
  assert.equal(discovered.size, 10);
});

test('missing ingredients, out-of-range actions and an unfinished dish block transitions', () => {
  const g = create();
  assert.equal(g.cook(0, 0), false);
  assert.equal(g.cook(1, 2), false);
  assert.equal(g.night(), false);
  assert.equal(g.collect(g.s.forage[0]), false);
  standBy(g, spots.bank);
  assert.equal(g.cook(0, 1), false);
  assert.deepEqual(g.s.store, [1, 1, 0, 0]);
  standBy(g, spots.cook);
  assert.ok(g.cook(0, 1));
  standBy(g, spots.bell);
  assert.equal(g.serve(), false);
  assert.equal(g.night(), false);
  const resumed = create(JSON.parse(JSON.stringify(g.s)));
  assert.deepEqual(resumed.s.known, []);
  assert.ok(resumed.serve());
  assert.equal(sum(resumed.s.store), 0);
  assert.equal(resumed.s.known.length, 1);
});

test('upgrades charge only valid purchases, cap at level two and improve the basket', () => {
  const g = create();
  assert.equal(g.upgrade(0), false);
  for (const i of [0, 1, 2]) {
    g.s.coins = 100;
    for (const level of [0, 1]) {
      const before = g.s.coins;
      const slots = capacity(g.s);
      assert.ok(g.upgrade(i));
      assert.equal(g.s.coins, before - cost(level));
      assert.equal(g.s.levels[i], level + 1);
      if (i === 1) assert.ok(capacity(g.s) > slots);
    }
    const balance = g.s.coins;
    assert.equal(g.upgrade(i), false);
    assert.equal(g.s.coins, balance);
  }
});

test('two hands always hold different tools and any loadout can be recovered', () => {
  const g = create();
  const key = () => [...g.s.tools].sort().join(',');
  const initial = key();
  assert.equal(g.equip(3), false);
  assert.equal(g.equip(g.s.tools[0]), false);
  const pairs = new Set();
  for (let step = 0; step < 6; step++) {
    const next = [0, 1, 2].find(i => !g.s.tools.includes(i));
    assert.ok(g.equip(next));
    assert.ok(g.s.tools.includes(next));
    assert.equal(g.s.tools.length, 2);
    assert.equal(new Set(g.s.tools).size, 2);
    pairs.add(key());
  }
  assert.ok(pairs.has(initial), 'initial loadout must be reachable after switching tools');
  assert.equal(pairs.size, 3);
});

test('two-slot bag can meet the three-item quota by depositing twice', () => {
  const g = startNight({day: 2, tools: [0, 2], coins: 20});
  const stock = [...g.s.store];
  const [a, b, c] = g.drops;
  assert.equal(g.upgrade(0), false);
  assert.equal(g.equip(1), false);
  assert.equal(g.ring(), false);
  for (const item of [a, b]) {
    standBy(g, item);
    assert.ok(g.collect(item));
    assert.equal(g.collect(item), false);
  }
  assert.deepEqual(g.s.store, stock);
  assert.equal(g.bank(), false);
  standBy(g, c);
  assert.equal(g.collect(c), false);
  assert.ok(g.drops.includes(c));
  standBy(g, spots.bank);
  assert.ok(g.bank());
  assert.equal(sum(g.pack), 0);
  assert.equal(g.bank(), false);
  assert.equal(ready(g.s), false);
  standBy(g, c);
  assert.ok(g.collect(c));
  standBy(g, spots.bank);
  assert.ok(g.bank());
  assert.equal(g.s.banked, 3);
  assert.equal(sum(g.s.store), sum(stock) + 3);
  assert.equal(g.ring(), false);
  standBy(g, spots.bell);
  assert.ok(g.ring());
  assert.equal(g.s.day, 3);
});

test('enemies spawn away from the player, including after repeated bad random draws', () => {
  for (const draw of [0, .25, .5, .75, .999]) {
    const g = new Game(fresh(), () => draw);
    for (const x of [-8, -4, 0, 4, 8]) {
      for (const z of [0, 2, 4]) {
        Object.assign(g.p, {x, z});
        g.tick(1 / 60);
        g.mobs.length = 0;
        for (const kind of ['crab', 'squid', 'boss']) {
          g.spawn(kind);
          assert.ok(dist(g.p, g.mobs.at(-1)) >= 5.2);
        }
      }
    }
  }
});

test('three timed strikes do 1, 1, 2 damage and drop loot only on the killing blow', () => {
  const g = startNight({day: 2});
  const squid = g.mobs.find(m => m.kind === 'squid');
  Object.assign(squid, {x: g.p.x - 1.5, z: g.p.z, born: 0});
  const count = g.drops.length;
  for (const hp of [3, 2, 0]) {
    assert.ok(g.attack());
    assert.equal(g.attack(), false);
    assert.equal(squid.hp, hp);
    assert.equal(g.drops.length, count + Number(hp === 0));
    for (let frame = 0; frame < 20; frame++) g.tick(1 / 60);
  }
  assert.ok(!g.mobs.includes(squid));
  for (let frame = 0; frame < 60; frame++) g.tick(1 / 60);
  assert.ok(g.attack());
  assert.equal(g.p.combo, 1);
});

test('dodge evades a telegraphed hit and cannot be spammed', () => {
  const g = startNight();
  Object.assign(g.mobs[0], {x: g.p.x - 0.8, z: g.p.z, born: 0, warn: .01});
  assert.ok(g.dodge(1, 0));
  assert.equal(g.dodge(1, 0), false);
  assert.equal(g.attack(), false);
  g.tick(1 / 60);
  assert.equal(g.p.hp, maxLife(g.s));
  assert.ok(g.mobs[0].rest > 0);
});

test('death and retry roll back deposits and preserve daytime upgrades, food and discoveries', () => {
  const g = create({day: 2, coins: 10, store: [2, 1, 0, 0]});
  assert.ok(g.cook(0, 0));
  assert.ok(g.serve(true));
  assert.ok(g.upgrade(0));
  const before = structuredClone(g.s);
  standBy(g, spots.bell);
  assert.ok(g.night());
  standBy(g, g.drops[0]);
  assert.ok(g.collect(g.drops[0]));
  standBy(g, spots.bank);
  assert.ok(g.bank());
  for (let frame = 0; frame < 75 * 60 && g.s.phase === 'night'; frame++) g.tick(1 / 60);
  assert.equal(g.s.phase, 'lost');
  assert.equal(g.p.hp, 0);
  assert.equal(g.attack(), false);
  assert.equal(g.ring(), false);
  assert.ok(g.retry());
  assert.deepEqual(g.s, {...before, phase: 'night'});
  assert.equal(g.p.hp, 7);
  assert.equal(sum(g.pack), 0);
  assert.equal(g.clock, 75);
  assert.equal(g.retry(), false);
});

test('dawn checks the quota and the final boss independently', () => {
  for (const [day, banked, bossDown, expected] of [
    [1, 0, false, 'lost'], [1, 1, false, 'day'],
    [3, 3, false, 'lost'], [3, 0, true, 'lost'], [3, 3, true, 'won'],
  ]) {
    const g = startNight({day});
    Object.assign(g.s, {banked, bossDown});
    standBy(g, spots.bell);
    if (expected === 'lost') assert.equal(g.ring(), false);
    g.clock = .01;
    g.tick(1 / 60);
    assert.equal(g.s.phase, expected);
    if (expected === 'lost') assert.ok(g.retry());
  }
});

// Navigate by continuous movement with a fixed time step. Attack nearby
// enemies while walking, and fail promptly if an objective is unreachable.
function seek(g, destination) {
  const phase = g.s.phase;
  for (let frame = 0; frame < 600; frame++) {
    const goal = destination();
    if (!goal) return;
    assert.equal(g.s.phase, phase);
    if (g.mobs.some(m => !m.born && dist(m, g.p) < 2.1)) g.attack();
    g.tick(1 / 60, goal.x - g.p.x, goal.z - g.p.z);
  }
  assert.fail('Could not reach objective on day ' + g.s.day);
}

test('complete three days on foot, bank supplies, kill the boss and reload the win', () => {
  const g = create();
  function walkTo(item) {
    seek(g, () => dist(g.p, item) > 1.45 && item);
    assert.equal(g.near()?.obj, item);
  }
  function gatherAll(list) {
    // Snapshot once so monster loot is optional.
    for (const item of [...list]) {
      walkTo(item);
      assert.ok(g.collect(item));
    }
  }

  for (let day = 1; day <= 3; day++) {
    const s = g.s;
    assert.equal(s.day, day);
    assert.equal(s.phase, 'day');
    assert.equal(s.buff, -1);
    assert.equal(s.forage.length, 4);
    assert.equal(g.near()?.kind, 'cook');
    if (day === 1) {
      assert.ok(g.cook(1, 0));
      assert.ok(g.serve());
    } else {
      assert.ok(g.cook(0, 2));
      assert.ok(g.serve(true));
      assert.ok(g.cook(1, 3));
      assert.ok(g.serve());
    }
    if (s.coins >= cost(s.levels[0])) assert.ok(g.upgrade(0));

    const total = sum(s.store);
    gatherAll(s.forage);
    assert.equal(sum(s.store), total + 4);
    assert.equal(sum(g.pack), 0);
    const saved = create(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(saved.s.store, s.store);
    assert.deepEqual(saved.s.forage, []);
    walkTo(spots.bell);
    assert.ok(g.night());
    assert.equal(s.banked, 0);
    assert.equal(g.mobs.some(m => m.kind === 'boss'), day === 3);
    gatherAll([...g.drops].reverse());
    assert.deepEqual(s.store, saved.s.store);
    assert.ok(sum(g.pack) >= target(s));
    const expectedStock = s.store.map((n, i) => n + g.pack[i]);
    walkTo(spots.bank);
    assert.ok(g.bank());
    if (day === 3) {
      seek(g, () => g.mobs.find(m => m.kind === 'boss'));
      assert.ok(s.bossDown);
    }
    assert.ok(ready(s));
    walkTo(spots.bell);
    assert.ok(g.ring());
    assert.deepEqual(g.s.store, expectedStock);
    assert.equal(g.events.at(-1).type, 'save');
  }

  assert.equal(g.s.phase, 'won');
  assert.equal(g.s.win, true);
  assert.equal(g.s.sold, 3);
  assert.equal(g.s.meals, 5);
  const resumed = create(JSON.parse(JSON.stringify(g.s)));
  assert.equal(resumed.s.phase, 'won');
  assert.equal(resumed.retry(), false);
  assert.equal(resumed.night(), false);
  assert.equal(resumed.cook(0, 1), false);
});

test('meal effects alter actual speed and attack damage, and a new meal replaces the old one', () => {
  const g = create({store: [2, 1, 1, 0]});
  const plain = create();
  assert.ok(g.cook(0, 1));
  assert.ok(g.serve(true));
  g.tick(1 / 60, 1, 0);
  plain.tick(1 / 60, 1, 0);
  assert.ok(Math.abs(g.p.x / plain.p.x - 1.25) < 1e-8);
  assert.ok(g.cook(0, 2));
  assert.ok(g.serve(true));
  const x = g.p.x;
  g.tick(1 / 60, 1, 0);
  assert.ok(Math.abs(g.p.x - x - plain.p.x) < 1e-8);
  standBy(g, spots.bell);
  assert.ok(g.night());
  Object.assign(g.mobs[0], {x: g.p.x - 1.5, z: g.p.z, born: 0});
  assert.ok(g.attack());
  assert.equal(g.mobs.length, 0);
});

test('the equipped lantern slows nearby enemies and an upgrade improves that effect', () => {
  function travel(tools, level) {
    const g = startNight({tools, levels: [0, 0, level]});
    const m = g.mobs[0];
    Object.assign(m, {x: g.p.x - 3.25, z: g.p.z, born: 0});
    const before = dist(m, g.p);
    g.tick(1 / 60);
    return before - dist(m, g.p);
  }
  const normal = travel([0, 1], 0);
  const slowed = travel([0, 2], 0);
  const upgraded = travel([0, 2], 1);
  assert.ok(normal > slowed && slowed > upgraded && upgraded > 0);
  assert.equal(travel([0, 1], 2), normal);
});

test('mixed ingredient IDs cannot spend the same unit twice',()=>{
 const g=create();assert.equal(g.cook(0,'0'),false);assert.deepEqual(g.s.store,[1,1,0,0])
});
test('a full pack gives the bank and bell priority over drops at the feet',()=>{
 const g=startNight({tools:[0,2]});g.pack=[1,1,0,0];
 for(const kind of ['bell','bank']){
  standBy(g,spots[kind]);g.drops=[{x:g.p.x,z:g.p.z,type:2}];
  assert.equal(g.near().kind,kind)
 }
});

import {validSave} from '../src/game.js'
test('saves accept actual checkpoints and reject incomplete, damaged and mid-night state',()=>{
 const v=fresh();assert.equal(validSave(v),true);
 assert.equal(validSave({version:1,day:1,store:v.store}),false);
 for (let patch of [{known:[11]},{store:[0,0,-1,0]},{levels:[1,1,3]},{tools:[1,1]},{phase:'night'},{forage:[{}]},{food:10}])assert.equal(validSave({...v,...patch}),false)
})
test('a single swing has one victim even inside a crowd',()=>{
 const g=startNight({day:2});
 g.mobs.forEach((m,i)=>Object.assign(m,{x:g.p.x+i*.26,z:g.p.z+1,born:0}));
 assert.ok(g.attack());assert.equal(g.mobs.filter(m=>m.hp<m.max).length,1)
})
