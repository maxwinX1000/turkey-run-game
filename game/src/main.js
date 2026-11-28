/* Turkey Run — game states, the render loop, the farmer chase, the HUD.
   States: title -> playing <-> paused -> caught / escaped -> playing. */
(function () {
  var cfg = TURKEY_RUN.config;
  var canvas = document.getElementById('scene');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(cfg.stages[0].sky);
  scene.fog = new THREE.Fog(cfg.stages[0].sky, 30, 120); // fog == sky: no horizon band

  var camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 4.3, 7.8);

  var hemi = new THREE.HemisphereLight(0xfff2d0, 0x5a7a3a, 0.85);
  scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xffe8b0, 1.1);
  sun.position.set(6, 12, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  scene.add(sun);

  // ---- ground: a scrolling canvas texture (grass + dirt path) ----
  var groundTex = TurkeyModels.groundTexture('#7a9e4f');
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(44, cfg.groundLength),
    new THREE.MeshLambertMaterial({ map: groundTex }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -80);
  ground.receiveShadow = true;
  scene.add(ground);

  // ---- actors ----
  var turkey = TurkeyModels.buildTurkey();
  scene.add(turkey);
  var farmer = TurkeyModels.buildFarmer();
  scene.add(farmer);

  var world = new TurkeyWorld.World(scene);
  world.setGroundTexture(groundTex);

  // title-screen backdrop: a barn and some trees standing in the yard
  var backdrop = [];
  function buildBackdrop() {
    var barn = TurkeyModels.buildBarn();
    barn.position.set(-9, 0, -18);
    scene.add(barn);
    backdrop.push(barn);
    for (var i = 0; i < 6; i++) {
      var tree = TurkeyModels.buildTree(i % 2 === 0);
      tree.position.set(i % 2 ? 8 + Math.random() * 4 : -8 - Math.random() * 4, 0, -8 - i * 7);
      scene.add(tree);
      backdrop.push(tree);
    }
  }
  buildBackdrop();

  // ---- sky: sun, drifting clouds, birds, rolling hills on the horizon ----
  // The near ground plane is only 44 wide; a wider plain underneath (same
  // green, a touch darker, just below it) carries the fields out to the
  // horizon so the hills sit on grass instead of floating on sky.
  var wideGround = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 220),
    new THREE.MeshLambertMaterial({ color: 0x6f9448 }));
  wideGround.rotation.x = -Math.PI / 2;
  wideGround.position.set(0, -0.15, -80);
  scene.add(wideGround);

  var sun = TurkeyModels.buildSun();
  sun.position.set(16, 15, -55);
  scene.add(sun);

  var hills = [];
  var hillCols = [0x5f8f3e, 0x6f9a48, 0x557f36, 0x67924a];
  var hillSpots = [
    [-58, -102, 26], [-30, -112, 30], [-6, -98, 22],
    [20, -110, 28], [48, -100, 24], [72, -114, 30]
  ];
  hillSpots.forEach(function (h, i) {
    var hill = TurkeyModels.buildHill(hillCols[i % hillCols.length]);
    hill.scale.set(h[2], h[2] * 0.22, h[2] * 0.5);
    hill.position.set(h[0], -0.5, h[1]);
    scene.add(hill);
    hills.push(hill);
  });

  var clouds = [];
  for (var ci = 0; ci < 6; ci++) {
    var cloud = TurkeyModels.buildCloud();
    cloud.position.set(-35 + ci * 13 + Math.random() * 5, 13 + Math.random() * 7, -45 - Math.random() * 40);
    var cs = 0.9 + Math.random() * 0.9;
    cloud.scale.set(cs, cs, cs);
    scene.add(cloud);
    clouds.push({ group: cloud, speed: 0.4 + Math.random() * 0.4 });
  }
  var birds = [];
  for (var bi = 0; bi < 3; bi++) {
    var bird = TurkeyModels.buildBird();
    bird.position.set(-25 + bi * 18, 12 + bi * 1.5, -30 - bi * 8);
    scene.add(bird);
    birds.push({ group: bird, speed: 1.4 + bi * 0.3, baseY: 12 + bi * 1.5, phase: bi * 2.1 });
  }
  function driftSky(dt, t) {
    clouds.forEach(function (c) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 44) c.group.position.x = -44;
    });
    birds.forEach(function (b) {
      b.group.position.x += b.speed * dt;
      b.group.position.y = b.baseY + Math.sin(t * 1.4 + b.phase) * 0.7;
      if (b.group.position.x > 44) { b.group.position.x = -44; b.baseY = 11 + Math.random() * 6; }
    });
  }

  // ---- state ----
  var state = 'title';
  var lane = 1;
  var turkeyX = 0, turkeyY = 0, vy = 0, jumping = false;
  var distance = 0, score = 0, cornCount = 0, lives = cfg.startLives;
  var farmerGap = cfg.startFarmerGap;
  var invuln = 0, runTime = 0, best = 0;
  var stageIdx = 0;
  var lastTime = performance.now();
  try { best = parseInt(localStorage.getItem('turkeyRunBest') || '0', 10) || 0; } catch (e) { best = 0; }

  // ---- HUD ----
  var el = {
    hud: document.getElementById('hud'),
    score: document.getElementById('hud-score'),
    distance: document.getElementById('hud-distance'),
    corn: document.getElementById('hud-corn'),
    stage: document.getElementById('hud-stage'),
    speed: document.getElementById('hud-speed'),
    lives: document.getElementById('hud-lives'),
    farmerFill: document.getElementById('farmer-fill'),
    farmerLabel: document.getElementById('farmer-label'),
    farmerMeter: document.getElementById('farmer-meter'),
    toast: document.getElementById('toast'),
    hint: document.getElementById('hint'),
    title: document.getElementById('title-screen'),
    caught: document.getElementById('caught-screen'),
    escaped: document.getElementById('escaped-screen'),
    pause: document.getElementById('pause-screen')
  };
  var toastTimer = null;
  function showToast(text, ms) {
    el.toast.textContent = text;
    el.toast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.add('hidden'); }, ms || 1600);
  }
  function showOnly(name) {
    ['title', 'caught', 'escaped', 'pause'].forEach(function (n) {
      el[n].classList.toggle('hidden', n !== name);
    });
    el.hud.classList.toggle('hidden', name === 'title');
    el.hint.classList.toggle('hidden', name !== null && name !== 'title' && state !== 'playing');
    if (name === null) { el.hud.classList.remove('hidden'); el.hint.classList.remove('hidden'); }
  }

  function updateHud() {
    el.score.textContent = score;
    el.distance.textContent = Math.floor(distance) + ' m';
    el.corn.textContent = cornCount;
    el.lives.textContent = '♥ '.repeat(Math.max(0, lives)).trim() || '—';
    var stage = TURKEY_RUN.stageFor(distance);
    el.stage.textContent = stage.name;
    el.speed.textContent = Math.round(stage.speed * 3.6) + ' km/h';
    var frac = Math.max(0, Math.min(1, farmerGap / cfg.maxFarmerGap));
    el.farmerFill.style.width = Math.round(frac * 100) + '%';
    el.farmerLabel.textContent = farmerGap <= 3 ? 'RIGHT BEHIND YOU!' : 'FARMER ' + Math.round(farmerGap) + 'm BEHIND';
    el.farmerMeter.classList.toggle('danger', farmerGap <= 3);
  }

  function fillEndStats(prefix) {
    document.getElementById(prefix + '-score').textContent = score;
    document.getElementById(prefix + '-distance').textContent = Math.floor(distance) + ' m';
    document.getElementById(prefix + '-corn').textContent = cornCount;
    document.getElementById(prefix + '-best').textContent = Math.floor(Math.max(best, distance)) + ' m';
  }

  function saveBest() {
    if (distance > best) {
      best = Math.floor(distance);
      try { localStorage.setItem('turkeyRunBest', String(best)); } catch (e) {}
    }
  }

  // ---- flow ----
  function startGame() {
    TurkeySounds.unlock();
    TurkeySounds.gobble();
    world.reset();
    lane = 1; turkeyX = 0; turkeyY = 0; vy = 0; jumping = false;
    distance = 0; score = 0; cornCount = 0; lives = cfg.startLives;
    farmerGap = cfg.startFarmerGap; invuln = 0; runTime = 0; stageIdx = 0;
    scene.background.set(cfg.stages[0].sky);
    scene.fog.color.set(cfg.stages[0].sky);
    state = 'playing';
    showOnly(null);
    updateHud();
    showToast('RUN! The farmer is coming!');
  }

  function endCaught(reason) {
    state = 'caught';
    saveBest();
    TurkeySounds.caught();
    fillEndStats('caught');
    showOnly('caught');
  }

  function endEscaped() {
    state = 'escaped';
    saveBest();
    TurkeySounds.escaped();
    fillEndStats('escaped');
    showOnly('escaped');
  }

  function togglePause() {
    if (state === 'playing') { state = 'paused'; showOnly('pause'); }
    else if (state === 'paused') { state = 'playing'; showOnly(null); lastTime = performance.now(); }
  }

  // ---- input ----
  new TurkeyInput.Input(function (action) {
    if (action === 'start') {
      if (state === 'title' || state === 'caught' || state === 'escaped') startGame();
    } else if (action === 'restart') {
      if (state === 'caught' || state === 'escaped' || state === 'paused') startGame();
    } else if (action === 'pause') {
      togglePause();
    } else if (state === 'playing') {
      if (action === 'left') lane = Math.max(0, lane - 1);
      else if (action === 'right') lane = Math.min(2, lane + 1);
      else if (action === 'jump' && !jumping) {
        jumping = true;
        vy = cfg.jumpVelocity;
        TurkeySounds.jump();
      }
    }
  });
  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('caught-retry').addEventListener('click', startGame);
  document.getElementById('escaped-retry').addEventListener('click', startGame);
  document.getElementById('resume-btn').addEventListener('click', togglePause);

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---- per-frame ----
  function animateTurkey(dt) {
    // steer toward the lane, tilt into the turn
    var targetX = cfg.lanes[lane];
    turkeyX += (targetX - turkeyX) * Math.min(1, dt * 10);
    turkey.rotation.z = (turkeyX - targetX) * 0.12;
    // jump physics
    if (jumping) {
      vy += cfg.gravity * dt;
      turkeyY += vy * dt;
      if (turkeyY <= 0) { turkeyY = 0; jumping = false; vy = 0; }
    }
    // bob + wing flap; wings spread wide mid-jump
    var flap = jumping ? Math.sin(runTime * 22) * 0.9 : Math.sin(runTime * 10) * 0.15;
    turkey.userData.wingL.rotation.z = 0.25 + flap;
    turkey.userData.wingR.rotation.z = -0.25 - flap;
    turkey.position.set(turkeyX, turkeyY + Math.abs(Math.sin(runTime * 9)) * 0.06, 0);
    turkey.rotation.y = Math.sin(runTime * 2.2) * 0.06;
    // blink while invulnerable after a hit
    turkey.visible = invuln <= 0 || Math.floor(runTime * 12) % 2 === 0;
  }

  function animateFarmer(dt) {
    // the farmer looms larger and closer as the gap shrinks, but stays off
    // to the side so he never blocks the turkey's lane
    var closeness = 1 - Math.max(0, Math.min(1, farmerGap / cfg.maxFarmerGap));
    var fz = 4.8 - closeness * 1.8;
    var fx = -1.5 + turkeyX * 0.25 + closeness * 0.8;
    farmer.position.set(fx, Math.abs(Math.sin(runTime * 11)) * 0.12, fz);
    farmer.scale.setScalar(0.72 + closeness * 0.4);
    farmer.rotation.y = 0.15;
    var swing = Math.sin(runTime * 11) * 0.7;
    farmer.userData.armL.rotation.x = swing;
    farmer.userData.armR.rotation.x = -swing;
    farmer.userData.legL.rotation.x = -swing;
    farmer.userData.legR.rotation.x = swing;
  }

  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    driftSky(dt, now / 1000);

    if (state === 'playing') {
      runTime += dt;
      var stage = TURKEY_RUN.stageFor(distance);
      var newIdx = TURKEY_RUN.stageIndexFor(distance);
      if (newIdx !== stageIdx) {
        stageIdx = newIdx;
        scene.background.set(stage.sky);
        scene.fog.color.set(stage.sky);
        showToast(stage.name + ' — FASTER!');
        TurkeySounds.alarm();
      }
      var speed = stage.speed;
      distance += speed * dt;
      score = Math.floor(distance) + cornCount * 25;
      // clean running slowly rebuilds the lead
      farmerGap = Math.min(cfg.maxFarmerGap, farmerGap + cfg.cleanLeadGain * dt);
      if (invuln > 0) invuln -= dt;

      var events = world.update(dt, speed, distance, stageIdx);
      score += events.passed * 5;

      var hit = world.checkHit(turkeyX, turkeyY);
      if (hit && invuln <= 0) {
        world.removeObstacle(hit);
        lives -= 1;
        farmerGap = Math.max(0, farmerGap - cfg.hitFarmerClose);
        invuln = 1.5;
        TurkeySounds.hit();
        if (lives <= 0 || farmerGap <= 0) {
          showToast(hit.tall ? 'THE OVEN! No — the KNIFE!' : 'STUMBLE!');
          updateHud();
          endCaught();
        } else {
          showToast(lives === 1 ? 'ONE LIFE LEFT!' : 'OUCH! The farmer gains ' + cfg.hitFarmerClose + 'm!');
        }
      }
      var got = world.checkCorn(turkeyX, turkeyY);
      if (got > 0) {
        cornCount += got;
        farmerGap = Math.min(cfg.maxFarmerGap, farmerGap + cfg.cornFarmerPush * got);
        TurkeySounds.corn();
      }
      if (events.gateReached) {
        updateHud();
        endEscaped();
      }
      animateTurkey(dt);
      animateFarmer(dt);
      updateHud();
    } else if (state === 'title') {
      runTime += dt;
      // idle scene: the turkey paces, the farmer lurks at the back
      turkey.position.set(Math.sin(runTime * 0.5) * 1.2, 0, 0);
      turkey.rotation.y = Math.sin(runTime * 0.5) * 0.4;
      turkey.userData.wingL.rotation.z = 0.25 + Math.sin(runTime * 3) * 0.1;
      turkey.userData.wingR.rotation.z = -0.25 - Math.sin(runTime * 3) * 0.1;
      farmer.position.set(-1.6, 0, 3.2);
      farmer.rotation.y = -0.4;
      camera.position.x = Math.sin(runTime * 0.15) * 0.8;
    } else {
      // caught / escaped / paused: keep the last frame's actors still
      animateFarmer(0);
    }

    // camera follows the turkey gently
    camera.position.x += (turkeyX * 0.45 - camera.position.x) * 0.08;
    camera.position.y = 4.3;
    camera.position.z = 7.8;
    camera.lookAt(turkeyX * 0.6, 1.0, -6);
    renderer.render(scene, camera);
  }

  // ---- test hooks (used by the maker's own CDP play-tests) ----
  window.__turkeyDebug = {
    state: function () { return state; },
    stats: function () { return { distance: distance, score: score, lives: lives, gap: farmerGap, corn: cornCount }; },
    setDistance: function (d) { distance = d; },
    setGap: function (g) { farmerGap = g; },
    forceCaught: function () { if (state === 'playing') endCaught('debug'); },
    forceEscaped: function () { if (state === 'playing') endEscaped(); },
    start: startGame
  };

  showOnly('title');
  updateHud();
  requestAnimationFrame(tick);
})();
