/* Turkey Run — every visible thing is built here from Three.js primitives.
   No model files: the turkey, the farmer, the oven, the knife and the whole
   farmyard are spheres, cones, boxes and cylinders, coloured in code. */
var TurkeyModels = (function () {
  function mat(color, opts) {
    var o = opts || {};
    return new THREE.MeshLambertMaterial({ color: color, flatShading: !!o.flat });
  }
  // Unlit material that ignores fog: for the sky (sun, clouds, birds, far
  // hills), which must stay bright and visible at any distance or stage.
  function basic(color, opts) {
    var o = opts || {};
    return new THREE.MeshBasicMaterial({
      color: color, fog: false,
      transparent: !!o.transparent, opacity: o.opacity == null ? 1 : o.opacity
    });
  }
  function mesh(geo, material, x, y, z) {
    var m = new THREE.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = true;
    return m;
  }
  function sphere(r, color, w, h) {
    return new THREE.SphereGeometry(r, w || 14, h || 10);
  }

  /* ---- The hero: a plump brown turkey with a fanned tail ---- */
  function buildTurkey() {
    var g = new THREE.Group();
    var brown = mat(0x6b4423), darkBrown = mat(0x4e2f16), cream = mat(0xe8dcc0);
    var body = mesh(sphere(0.55), brown, 0, 0.72, 0);
    body.scale.set(1, 1.15, 1.25);
    g.add(body);
    var breast = mesh(sphere(0.4), cream, 0, 0.62, 0.38);
    breast.scale.set(0.9, 1, 0.7);
    g.add(breast);
    // tail fan: five flattened feathers fanning up behind
    for (var i = -2; i <= 2; i++) {
      var feather = mesh(sphere(0.34), i % 2 ? darkBrown : brown, i * 0.26, 1.05, -0.52);
      feather.scale.set(0.55, 1.5, 0.18);
      feather.rotation.x = -0.5;
      feather.rotation.z = -i * 0.28;
      g.add(feather);
    }
    // head + beak + wattle + snood
    var head = mesh(sphere(0.26), mat(0x8a5a2b), 0, 1.42, 0.42);
    g.add(head);
    var beak = mesh(new THREE.ConeGeometry(0.09, 0.3, 8), mat(0xe8a33d), 0, 1.4, 0.72);
    beak.rotation.x = Math.PI / 2;
    g.add(beak);
    var wattle = mesh(sphere(0.09), mat(0xc0392b), 0, 1.28, 0.6);
    wattle.scale.set(1, 1.5, 0.7);
    g.add(wattle);
    var snood = mesh(new THREE.ConeGeometry(0.045, 0.22, 6), mat(0xc0392b), 0, 1.52, 0.62);
    snood.rotation.x = 0.5;
    g.add(snood);
    // eyes
    g.add(mesh(sphere(0.045), mat(0x1a1a1a), -0.11, 1.48, 0.62));
    g.add(mesh(sphere(0.045), mat(0x1a1a1a), 0.11, 1.48, 0.62));
    // wings (flap targets, kept as named children)
    var wingL = mesh(sphere(0.3), darkBrown, -0.5, 0.85, 0);
    wingL.scale.set(0.35, 1, 1.2);
    wingL.name = 'wingL';
    g.add(wingL);
    var wingR = mesh(sphere(0.3), darkBrown, 0.5, 0.85, 0);
    wingR.scale.set(0.35, 1, 1.2);
    wingR.name = 'wingR';
    g.add(wingR);
    // legs
    var legMat = mat(0xe8a33d);
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), legMat, -0.18, 0.21, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), legMat, 0.18, 0.21, 0));
    g.userData.wingL = wingL;
    g.userData.wingR = wingR;
    return g;
  }

  /* ---- The farmer: overalls, straw hat, red shirt, rolling pin ---- */
  function buildFarmer() {
    var g = new THREE.Group();
    var shirt = mat(0xc0392b), denim = mat(0x3a5a8c), skin = mat(0xe8b88a);
    var body = mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.05, 10), denim, 0, 1.05, 0);
    g.add(body);
    var chest = mesh(new THREE.BoxGeometry(0.85, 0.5, 0.5), shirt, 0, 1.45, 0);
    g.add(chest);
    var head = mesh(sphere(0.3), skin, 0, 2.0, 0);
    g.add(head);
    // straw hat: brim + dome
    var brim = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 14), mat(0xd9b64a), 0, 2.2, 0);
    g.add(brim);
    var dome = mesh(sphere(0.3), mat(0xd9b64a), 0, 2.28, 0);
    dome.scale.set(1, 0.6, 1);
    g.add(dome);
    // nose + moustache + angry brows
    g.add(mesh(sphere(0.07), skin, 0, 1.98, 0.3));
    var mo = mesh(new THREE.BoxGeometry(0.3, 0.07, 0.06), mat(0x5a3a1a), 0, 1.88, 0.3);
    g.add(mo);
    // arms pumping as he runs; right hand holds a rolling pin
    var armL = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 6), shirt, -0.55, 1.35, 0);
    armL.name = 'armL';
    g.add(armL);
    var armR = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 6), shirt, 0.55, 1.35, 0);
    armR.name = 'armR';
    g.add(armR);
    var pin = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.55, 8), mat(0xb08954), 0.55, 1.05, 0.25);
    pin.rotation.x = Math.PI / 2;
    g.add(pin);
    // legs
    var legL = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.75, 6), denim, -0.22, 0.38, 0);
    legL.name = 'legL';
    g.add(legL);
    var legR = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.75, 6), denim, 0.22, 0.38, 0);
    legR.name = 'legR';
    g.add(legR);
    g.userData.armL = armL; g.userData.armR = armR;
    g.userData.legL = legL; g.userData.legR = legR;
    return g;
  }

  /* ---- Hazards ---- */
  function buildOven() {
    var g = new THREE.Group();
    var steel = mat(0x8a8f96), dark = mat(0x3c3f45);
    var box = mesh(new THREE.BoxGeometry(1.7, 1.9, 0.9), steel, 0, 0.95, 0);
    g.add(box);
    var door = mesh(new THREE.BoxGeometry(1.3, 1.1, 0.1), dark, 0, 0.95, 0.48);
    g.add(door);
    // glowing hot interior slit
    var glow = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.28, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xff7a1a }));
    glow.position.set(0, 0.95, 0.54);
    g.add(glow);
    var handle = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), dark, 0, 1.62, 0.5);
    handle.rotation.z = Math.PI / 2;
    g.add(handle);
    var chimney = mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.8, 8), dark, 0.55, 2.25, 0);
    g.add(chimney);
    var dial = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 10), mat(0xe2483d), -0.55, 1.75, 0.48);
    dial.rotation.x = Math.PI / 2;
    g.add(dial);
    return g;
  }

  function buildKnife() {
    var g = new THREE.Group();
    // a carving knife stuck upright in the dirt, blade glinting
    var blade = mesh(new THREE.BoxGeometry(0.12, 1.7, 0.42), mat(0xd7dde3), 0, 1.15, 0);
    blade.rotation.z = 0.12;
    g.add(blade);
    var tip = mesh(new THREE.ConeGeometry(0.21, 0.5, 4), mat(0xd7dde3), -0.1, 2.2, 0);
    tip.rotation.z = -0.35;
    tip.scale.set(1, 1, 0.35);
    g.add(tip);
    var handle = mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 8), mat(0x4e2f16), 0.18, 0.35, 0);
    handle.rotation.z = -0.15;
    g.add(handle);
    var mound = mesh(sphere(0.5), mat(0x6b4a26), 0, 0.08, 0);
    mound.scale.set(1.4, 0.3, 1.4);
    g.add(mound);
    return g;
  }

  function buildHayBale() {
    var g = new THREE.Group();
    var bale = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 12), mat(0xd9b64a), 0, 0.55, 0);
    bale.rotation.z = Math.PI / 2;
    g.add(bale);
    var band = mesh(new THREE.TorusGeometry(0.56, 0.04, 6, 16), mat(0x8a6a2a), 0, 0.55, 0);
    band.rotation.y = Math.PI / 2;
    g.add(band);
    return g;
  }

  function buildFence() {
    var g = new THREE.Group();
    var wood = mat(0x8a6a3a);
    for (var i = -1; i <= 1; i++) {
      g.add(mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), wood, i * 0.95, 0.5, 0));
    }
    var rail1 = mesh(new THREE.BoxGeometry(2.2, 0.12, 0.08), wood, 0, 0.85, 0);
    var rail2 = mesh(new THREE.BoxGeometry(2.2, 0.12, 0.08), wood, 0, 0.45, 0);
    g.add(rail1); g.add(rail2);
    return g;
  }

  function buildPumpkin() {
    var g = new THREE.Group();
    var p = mesh(sphere(0.5), mat(0xe2701d), 0, 0.42, 0);
    p.scale.set(1, 0.85, 1);
    g.add(p);
    var stem = mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.25, 6), mat(0x4a6b2a), 0, 0.9, 0);
    stem.rotation.z = 0.2;
    g.add(stem);
    return g;
  }

  /* ---- Pickups & scenery ---- */
  function buildCorn() {
    var g = new THREE.Group();
    var cob = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 8), mat(0xf2c230), 0, 0.55, 0);
    g.add(cob);
    var husk = mesh(new THREE.ConeGeometry(0.16, 0.4, 6), mat(0x4a8a3a), 0, 0.2, 0);
    husk.rotation.x = Math.PI;
    g.add(husk);
    return g;
  }

  function buildGate() {
    var g = new THREE.Group();
    var wood = mat(0x6b4423);
    var postL = mesh(new THREE.BoxGeometry(0.35, 3.4, 0.35), wood, -3.4, 1.7, 0);
    var postR = mesh(new THREE.BoxGeometry(0.35, 3.4, 0.35), wood, 3.4, 1.7, 0);
    var beam = mesh(new THREE.BoxGeometry(7.2, 0.4, 0.4), wood, 0, 3.3, 0);
    g.add(postL); g.add(postR); g.add(beam);
    var sign = mesh(new THREE.BoxGeometry(2.6, 0.8, 0.12), mat(0xe8dcc0), 0, 2.7, 0);
    g.add(sign);
    // pumpkin lanterns on the posts
    var p1 = buildPumpkin(); p1.position.set(-3.4, 3.4, 0); p1.scale.set(0.8, 0.8, 0.8);
    var p2 = buildPumpkin(); p2.position.set(3.4, 3.4, 0); p2.scale.set(0.8, 0.8, 0.8);
    g.add(p1); g.add(p2);
    return g;
  }

  function buildTree(autumn) {
    var g = new THREE.Group();
    var trunk = mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 7), mat(0x5a3a1a), 0, 0.8, 0);
    g.add(trunk);
    var colors = autumn ? [0xd96a1e, 0xc0392b, 0xe8a33d] : [0x4a8a3a, 0x3a7a2a, 0x5a9a3a];
    var c = colors[Math.floor(Math.random() * colors.length)];
    var top = mesh(new THREE.ConeGeometry(1.1, 2.2, 8), mat(c), 0, 2.6, 0);
    g.add(top);
    var top2 = mesh(new THREE.ConeGeometry(0.8, 1.6, 8), mat(c), 0, 3.8, 0);
    g.add(top2);
    return g;
  }

  function buildBarn() {
    var g = new THREE.Group();
    var red = mat(0x9c2b1e);
    var base = mesh(new THREE.BoxGeometry(6, 4, 5), red, 0, 2, 0);
    g.add(base);
    // gable roof: two sloped slabs meeting at the ridge
    var roofMat = mat(0x5a3a1a);
    var slopeL = mesh(new THREE.BoxGeometry(3.6, 0.18, 5.4), roofMat, -1.45, 5.0, 0);
    slopeL.rotation.z = 0.62;
    var slopeR = mesh(new THREE.BoxGeometry(3.6, 0.18, 5.4), roofMat, 1.45, 5.0, 0);
    slopeR.rotation.z = -0.62;
    g.add(slopeL); g.add(slopeR);
    var door = mesh(new THREE.BoxGeometry(2.2, 2.6, 0.15), mat(0xe8dcc0), 0, 1.3, 2.55);
    g.add(door);
    return g;
  }

  /* ---- Sky: sun, clouds, birds, far hills (all fog-proof) ---- */
  function buildSun() {
    var g = new THREE.Group();
    // soft glow halo, then the bright disc, then a thin ring
    var glow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), basic(0xffdf66, { transparent: true, opacity: 0.25 }));
    glow.position.z = -0.1;
    g.add(glow);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), basic(0xffdf4d));
    g.add(disc);
    var ring = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.3, 24), basic(0xfff3a0, { transparent: true, opacity: 0.7 }));
    ring.position.z = 0.05;
    g.add(ring);
    return g;
  }

  function buildCloud() {
    var g = new THREE.Group();
    var white = basic(0xffffff);
    // a puffy cluster: one big puff, two medium, two small
    var puffs = [
      [0, 0, 0, 1.6], [-1.7, -0.25, 0, 1.1], [1.7, -0.2, 0, 1.2],
      [-0.8, 0.55, 0, 1.0], [0.9, 0.5, 0, 0.95]
    ];
    for (var i = 0; i < puffs.length; i++) {
      var p = puffs[i];
      var s = new THREE.Mesh(sphere(p[3], 0xffffff, 12, 8), white);
      s.position.set(p[0], p[1], p[2]);
      s.scale.y = 0.62;
      g.add(s);
    }
    return g;
  }

  function buildBird() {
    var g = new THREE.Group();
    var dark = basic(0x2a2a2a);
    var w1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), dark);
    w1.rotation.z = 0.5;
    w1.position.set(-0.26, 0.12, 0);
    var w2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.06), dark);
    w2.rotation.z = -0.5;
    w2.position.set(0.26, 0.12, 0);
    g.add(w1); g.add(w2);
    return g;
  }

  // A rolling hill on the horizon: a huge flattened dome, fog-proof so it
  // reads as a distant ridge instead of washing out into the sky.
  function buildHill(color) {
    var h = new THREE.Mesh(sphere(1, color, 20, 12), new THREE.MeshLambertMaterial({ color: color, fog: false }));
    h.scale.y = 0.22;
    return h;
  }

  /* ---- More farmyard scenery (all off-path, never hazards) ---- */
  function buildBush() {
    var g = new THREE.Group();
    var greens = [mat(0x3a7a2a), mat(0x4a8a3a), mat(0x5a9a3a)];
    var blobs = [[0, 0.45, 0, 0.75], [-0.55, 0.35, 0.15, 0.5], [0.55, 0.35, -0.1, 0.55]];
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var s = mesh(sphere(b[3]), greens[i % greens.length], b[0], b[1], b[2]);
      s.scale.y = 0.75;
      g.add(s);
    }
    return g;
  }

  function buildFlowers() {
    var g = new THREE.Group();
    var petalColors = [0xe2483d, 0xf2c230, 0xffffff, 0xe2709e, 0xff8c42];
    for (var i = 0; i < 5; i++) {
      var x = -0.7 + i * 0.35 + (Math.random() - 0.5) * 0.15;
      var z = (Math.random() - 0.5) * 0.5;
      var stem = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5), mat(0x3a7a2a), x, 0.25, z);
      g.add(stem);
      g.add(mesh(sphere(0.11), mat(petalColors[i % petalColors.length]), x, 0.55, z));
    }
    return g;
  }

  // A long fence run along the field edge: clearly off-path, three panels
  // long, so it never reads as the single jumpable fence hazard on the path.
  function buildFenceRow() {
    var g = new THREE.Group();
    for (var i = -1; i <= 1; i++) {
      var f = buildFence();
      f.position.set(0, 0, i * 2.3);
      g.add(f);
    }
    return g;
  }

  function buildWindmill() {
    var g = new THREE.Group();
    var tower = mesh(new THREE.CylinderGeometry(0.9, 1.5, 6.5, 8), mat(0x9c8a6a), 0, 3.25, 0);
    g.add(tower);
    var cap = mesh(new THREE.ConeGeometry(1.25, 1.4, 8), mat(0x8a3a2a), 0, 7.1, 0);
    g.add(cap);
    // four blades on the front face, fixed in a jaunty X
    var bladeMat = mat(0xe8dcc0);
    for (var i = 0; i < 4; i++) {
      var blade = mesh(new THREE.BoxGeometry(0.35, 2.6, 0.08), bladeMat, 0, 0, 0);
      var holder = new THREE.Group();
      blade.position.y = 1.5;
      holder.add(blade);
      holder.rotation.z = i * Math.PI / 2 + 0.35;
      holder.position.set(0, 5.6, 1.0);
      g.add(holder);
    }
    var hub = mesh(sphere(0.3), mat(0x5a3a1a), 0, 5.6, 1.05);
    g.add(hub);
    return g;
  }

  function buildSilo() {
    var g = new THREE.Group();
    var body = mesh(new THREE.CylinderGeometry(1.15, 1.15, 5, 12), mat(0xb8bcc2), 0, 2.5, 0);
    g.add(body);
    var dome = mesh(sphere(1.15), mat(0x9aa0a8), 0, 5, 0);
    dome.scale.y = 0.55;
    g.add(dome);
    for (var i = 0; i < 3; i++) {
      var band = mesh(new THREE.TorusGeometry(1.16, 0.05, 6, 20), mat(0x8a8f96), 0, 1.2 + i * 1.6, 0);
      band.rotation.x = Math.PI / 2;
      g.add(band);
    }
    return g;
  }

  function buildFarmhouse() {
    var g = new THREE.Group();
    var walls = mesh(new THREE.BoxGeometry(3.6, 2.3, 3.2), mat(0xf0ead8), 0, 1.15, 0);
    g.add(walls);
    var roofMat = mat(0x7a4a2a);
    var sL = mesh(new THREE.BoxGeometry(2.3, 0.16, 3.6), roofMat, -0.95, 2.9, 0);
    sL.rotation.z = 0.55;
    var sR = mesh(new THREE.BoxGeometry(2.3, 0.16, 3.6), roofMat, 0.95, 2.9, 0);
    sR.rotation.z = -0.55;
    g.add(sL); g.add(sR);
    var chimney = mesh(new THREE.BoxGeometry(0.4, 1.1, 0.4), mat(0x9c5a3a), 1.1, 3.4, -0.8);
    g.add(chimney);
    var door = mesh(new THREE.BoxGeometry(0.8, 1.5, 0.1), mat(0x6b4423), 0, 0.75, 1.62);
    g.add(door);
    var winMat = mat(0x3a6a9c);
    g.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.08), winMat, -1.15, 1.4, 1.62));
    g.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.08), winMat, 1.15, 1.4, 1.62));
    return g;
  }

  // Round-canopy tree: a different silhouette from the cone pines.
  function buildRoundTree(autumn) {
    var g = new THREE.Group();
    var trunk = mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.8, 7), mat(0x5a3a1a), 0, 0.9, 0);
    g.add(trunk);
    var colors = autumn ? [0xd96a1e, 0xc0392b, 0xe8a33d] : [0x4a8a3a, 0x5a9a3a, 0x3a7a2a];
    var c = colors[Math.floor(Math.random() * colors.length)];
    var canopy = mesh(sphere(1.25), mat(c), 0, 2.6, 0);
    canopy.scale.y = 0.9;
    g.add(canopy);
    var canopy2 = mesh(sphere(0.85), mat(c), 0.85, 2.1, 0.2);
    g.add(canopy2);
    var canopy3 = mesh(sphere(0.8), mat(c), -0.8, 2.15, -0.15);
    g.add(canopy3);
    return g;
  }

  function groundTexture(color) {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 256);
    // one dirt path down the middle (the turkey's lane strip)
    ctx.fillStyle = 'rgba(160, 120, 70, 0.85)';
    ctx.fillRect(104, 0, 48, 256);
    ctx.fillStyle = 'rgba(120, 85, 45, 0.5)';
    for (var i = 0; i < 40; i++) {
      ctx.fillRect(106 + Math.random() * 44, Math.random() * 256, 5, 3);
    }
    // grass tufts everywhere except on the path
    ctx.fillStyle = 'rgba(40, 90, 30, 0.55)';
    for (var j = 0; j < 60; j++) {
      var x = Math.random() * 256;
      if (x > 100 && x < 156) continue;
      ctx.fillRect(x, Math.random() * 256, 3, 8);
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 8);
    return tex;
  }

  return {
    buildTurkey: buildTurkey, buildFarmer: buildFarmer, buildOven: buildOven,
    buildKnife: buildKnife, buildHayBale: buildHayBale, buildFence: buildFence,
    buildPumpkin: buildPumpkin, buildCorn: buildCorn, buildGate: buildGate,
    buildTree: buildTree, buildBarn: buildBarn, groundTexture: groundTexture,
    buildSun: buildSun, buildCloud: buildCloud, buildBird: buildBird,
    buildHill: buildHill, buildBush: buildBush, buildFlowers: buildFlowers,
    buildFenceRow: buildFenceRow, buildWindmill: buildWindmill,
    buildSilo: buildSilo, buildFarmhouse: buildFarmhouse,
    buildRoundTree: buildRoundTree
  };
})();
