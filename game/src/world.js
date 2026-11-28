/* Turkey Run — the moving world: spawns hazards, corn and scenery, scrolls
   them toward the camera, and tests collisions against the turkey.
   Jumpable (low): hay, fence, pumpkin. Must-dodge (tall): oven, knife. */
var TurkeyWorld = (function () {
  var cfg = TURKEY_RUN.config;

  function pickWeighted(weights) {
    var total = 0;
    for (var i = 0; i < weights.length; i++) total += weights[i];
    var r = Math.random() * total;
    for (var j = 0; j < weights.length; j++) {
      r -= weights[j];
      if (r <= 0) return j;
    }
    return weights.length - 1;
  }

  function World(scene) {
    this.scene = scene;
    this.obstacles = []; // {group, lane, kind, tall, passed}
    this.corns = []; // {group, lane, taken}
    this.scenery = []; // {group, speed}
    this.gate = null;
    this.gateSpawned = false;
    this.spawnTimer = 0.6;
    this.sceneryTimer = 0;
    this.groundTex = null;
  }

  World.prototype.reset = function () {
    var self = this;
    this.obstacles.forEach(function (o) { self.scene.remove(o.group); });
    this.corns.forEach(function (c) { self.scene.remove(c.group); });
    this.scenery.forEach(function (s) { self.scene.remove(s.group); });
    if (this.gate) { this.scene.remove(this.gate); this.gate = null; }
    this.obstacles = []; this.corns = []; this.scenery = [];
    this.gateSpawned = false;
    this.spawnTimer = 0.7;
    this.sceneryTimer = 0;
  };

  World.prototype.setGroundTexture = function (tex) { this.groundTex = tex; };

  World.prototype.spawnObstacleRow = function (stageIdx) {
    var kinds = ['hay', 'fence', 'pumpkin', 'oven', 'knife'];
    var weights = cfg.spawnTable[stageIdx];
    // 1 or 2 lanes blocked (never all three), so there is always a way out.
    var blocked = Math.random() < 0.45 ? 2 : 1;
    var lanes = [0, 1, 2].sort(function () { return Math.random() - 0.5; }).slice(0, blocked);
    var self = this;
    lanes.forEach(function (lane) {
      var kind = kinds[pickWeighted(weights)];
      var group;
      if (kind === 'hay') group = TurkeyModels.buildHayBale();
      else if (kind === 'fence') group = TurkeyModels.buildFence();
      else if (kind === 'pumpkin') group = TurkeyModels.buildPumpkin();
      else if (kind === 'oven') group = TurkeyModels.buildOven();
      else group = TurkeyModels.buildKnife();
      group.position.set(cfg.lanes[lane], 0, cfg.spawnZ - Math.random() * 4);
      self.scene.add(group);
      self.obstacles.push({
        group: group, lane: lane, kind: kind,
        tall: kind === 'oven' || kind === 'knife', passed: false
      });
    });
    // sometimes a corn trail in a free lane, arcing over a low hazard
    var free = [0, 1, 2].filter(function (l) { return lanes.indexOf(l) === -1; });
    if (free.length && Math.random() < 0.7) {
      var cornLane = free[Math.floor(Math.random() * free.length)];
      var n = 3 + Math.floor(Math.random() * 3);
      for (var i = 0; i < n; i++) {
        var corn = TurkeyModels.buildCorn();
        corn.position.set(cfg.lanes[cornLane], 0.1, cfg.spawnZ - 2 - i * 1.6);
        corn.rotation.y = Math.random() * Math.PI;
        this.scene.add(corn);
        this.corns.push({ group: corn, lane: cornLane, taken: false });
      }
    }
  };

  World.prototype.spawnScenery = function () {
    this.spawnSceneryOne();
    // a third of the time, fill the other side too, so both edges of the
    // path feel lived-in instead of one bare strip of grass
    if (Math.random() < 0.33) this.spawnSceneryOne(true);
  };

  World.prototype.spawnSceneryOne = function (otherSide) {
    var side = otherSide ? (this._lastScenerySide > 0 ? -1 : 1)
      : (Math.random() < 0.5 ? -1 : 1);
    this._lastScenerySide = side;
    var kind = Math.random();
    var g, far = false;
    if (kind < 0.16) g = TurkeyModels.buildTree(true);          // autumn pine
    else if (kind < 0.26) g = TurkeyModels.buildTree(false);    // green pine
    else if (kind < 0.38) g = TurkeyModels.buildRoundTree(Math.random() < 0.5);
    else if (kind < 0.50) g = TurkeyModels.buildBush();
    else if (kind < 0.60) g = TurkeyModels.buildFlowers();
    else if (kind < 0.68) g = TurkeyModels.buildFenceRow();
    else if (kind < 0.76) g = TurkeyModels.buildPumpkin();
    else if (kind < 0.84) g = TurkeyModels.buildHayBale();
    else if (kind < 0.88) { g = TurkeyModels.buildBarn(); far = true; }
    else if (kind < 0.92) { g = TurkeyModels.buildWindmill(); far = true; }
    else if (kind < 0.96) { g = TurkeyModels.buildSilo(); far = true; }
    else { g = TurkeyModels.buildFarmhouse(); far = true; }
    // big structures sit further out so they frame the field instead of
    // crowding the path; small tufts stay close to the dirt
    var x = side * (far ? 9.5 + Math.random() * 5 : 5.5 + Math.random() * 7);
    g.position.set(x, 0, cfg.spawnZ - Math.random() * 10);
    g.rotation.y = Math.random() * Math.PI;
    this.scene.add(g);
    this.scenery.push({ group: g });
  };

  World.prototype.spawnGate = function () {
    var gate = TurkeyModels.buildGate();
    gate.position.set(0, 0, cfg.spawnZ);
    this.scene.add(gate);
    this.gate = gate;
    this.gateSpawned = true;
  };

  // Move everything toward the camera; returns events for the main loop.
  World.prototype.update = function (dt, speed, distance, stageIdx) {
    var events = { hit: null, corn: 0, passed: 0, gateReached: false };
    var dz = speed * dt;
    var self = this;

    if (this.groundTex) this.groundTex.offset.y -= (dz / cfg.groundLength) * 8;

    // spawn rows until the gate appears near the escape distance
    if (!this.gateSpawned) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnObstacleRow(stageIdx);
        this.spawnTimer = cfg.stages[stageIdx].spawnEvery * (0.85 + Math.random() * 0.4);
      }
      if (distance >= cfg.escapeDistance - 90) this.spawnGate();
    }
    this.sceneryTimer -= dt;
    if (this.sceneryTimer <= 0) {
      this.spawnScenery();
      this.sceneryTimer = 0.28 + Math.random() * 0.4;
    }

    // obstacles: move, collide, clean up
    for (var i = this.obstacles.length - 1; i >= 0; i--) {
      var o = this.obstacles[i];
      o.group.position.z += dz;
      o.group.rotation.y += o.kind === 'knife' ? 0 : 0; // knives stand still
      if (o.group.position.z > cfg.despawnZ) {
        this.scene.remove(o.group);
        this.obstacles.splice(i, 1);
        continue;
      }
      if (!o.passed && o.group.position.z > 0.6) {
        o.passed = true;
        events.passed++;
      }
    }
    // corn: move, spin, clean up
    for (var j = this.corns.length - 1; j >= 0; j--) {
      var c = this.corns[j];
      c.group.position.z += dz;
      c.group.rotation.y += dt * 3;
      if (c.group.position.z > cfg.despawnZ) {
        this.scene.remove(c.group);
        this.corns.splice(j, 1);
      }
    }
    // scenery: move, clean up
    for (var k = this.scenery.length - 1; k >= 0; k--) {
      var s = this.scenery[k];
      s.group.position.z += dz;
      if (s.group.position.z > cfg.despawnZ + 4) {
        this.scene.remove(s.group);
        this.scenery.splice(k, 1);
      }
    }
    // the gate rolls in last
    if (this.gate) {
      this.gate.position.z += dz;
      if (this.gate.position.z >= 0) events.gateReached = true;
    }
    return events;
  };

  // Collision test against the turkey: lane match + z window + jump height.
  // Returns the obstacle hit, or null. Jumpable hazards clear when the
  // turkey is high enough; tall ones (oven, knife) never clear.
  World.prototype.checkHit = function (turkeyX, turkeyY) {
    for (var i = 0; i < this.obstacles.length; i++) {
      var o = this.obstacles[i];
      var z = o.group.position.z;
      if (z < -1.1 || z > 1.1) continue;
      if (Math.abs(o.group.position.x - turkeyX) > 1.05) continue;
      if (!o.tall && turkeyY > 0.85) continue; // jumped clean over it
      return o;
    }
    return null;
  };

  World.prototype.removeObstacle = function (ob) {
    var idx = this.obstacles.indexOf(ob);
    if (idx !== -1) {
      this.scene.remove(ob.group);
      this.obstacles.splice(idx, 1);
    }
  };

  // Corn pickup test: same lane, close z, low enough to grab.
  World.prototype.checkCorn = function (turkeyX, turkeyY) {
    var got = 0;
    for (var i = this.corns.length - 1; i >= 0; i--) {
      var c = this.corns[i];
      var z = c.group.position.z;
      if (z < -1.0 || z > 1.0) continue;
      if (Math.abs(c.group.position.x - turkeyX) > 1.0) continue;
      if (turkeyY > 1.6) continue; // jumped clean over the cob
      this.scene.remove(c.group);
      this.corns.splice(i, 1);
      got++;
    }
    return got;
  };

  return { World: World };
})();
