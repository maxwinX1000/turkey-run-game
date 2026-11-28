/* Turkey Run — tuning and stage table. One place for every number the
   game balances on, so difficulty can be tuned without touching logic. */
var TURKEY_RUN = (function () {
  var LANES = [-2.3, 0, 2.3];
  var CONFIG = {
    lanes: LANES,
    laneWidth: 2.3,
    // Turkey stays near z = 0; the world rushes toward +z.
    spawnZ: -62,
    despawnZ: 10,
    groundLength: 200,
    escapeDistance: 1500, // metres to the farm gate
    startLives: 3,
    startFarmerGap: 12, // metres of lead over the farmer
    maxFarmerGap: 14,
    farmerCatchGap: 0,
    hitFarmerClose: 4, // metres the farmer gains on a stumble
    cornFarmerPush: 0.6, // metres of lead a corn cob buys back
    cleanLeadGain: 0.12, // metres per second while running clean
    jumpVelocity: 8.6,
    gravity: -24,
    // Stages: farmyard -> barnyard -> kitchen approach. Speed and spawn
    // density rise; the sky warms as the kitchen (and the oven) nears.
    stages: [
      { name: 'FARMYARD', from: 0, speed: 9, spawnEvery: 1.05, sky: 0x8ec9ee, fog: 0xa8d4f0, ground: 0x7a9e4f },
      { name: 'BARNYARD', from: 400, speed: 11.5, spawnEvery: 0.9, sky: 0xf2b879, fog: 0xe8c49a, ground: 0x8a8a48 },
      { name: 'KITCHEN APPROACH', from: 900, speed: 13.5, spawnEvery: 0.75, sky: 0xe2703a, fog: 0xd98a5f, ground: 0x9c6b3f }
    ],
    // Spawn weights per stage index: [hay, fence, pumpkin, oven, knife]
    spawnTable: [
      [0.30, 0.28, 0.22, 0.10, 0.10],
      [0.24, 0.24, 0.18, 0.18, 0.16],
      [0.18, 0.18, 0.14, 0.25, 0.25]
    ]
  };

  function stageFor(distance) {
    var stage = CONFIG.stages[0];
    for (var i = 0; i < CONFIG.stages.length; i++) {
      if (distance >= CONFIG.stages[i].from) stage = CONFIG.stages[i];
    }
    return stage;
  }

  function stageIndexFor(distance) {
    var idx = 0;
    for (var i = 0; i < CONFIG.stages.length; i++) {
      if (distance >= CONFIG.stages[i].from) idx = i;
    }
    return idx;
  }

  return { config: CONFIG, stageFor: stageFor, stageIndexFor: stageIndexFor };
})();
