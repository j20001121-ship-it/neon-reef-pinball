import { ReefAudio } from "./audio.js";
import {
  clamp,
  collideBalls,
  collideWithCircle,
  collideWithSegment,
  quadraticPoint,
  reflectBall,
} from "./physics.js";
import { drawGame, PANEL_BUTTONS } from "./render.js";
import {
  BUMPERS,
  PEARL_TARGET,
  POSTS,
  RAMPS,
  ROLLOVERS,
  SLINGSHOTS,
  TABLE,
  TARGETS,
  WALLS,
} from "./table.js";

const canvas = document.querySelector("#game");
const statusElement = document.querySelector("#status");
const ctx = canvas.getContext("2d");
const audio = new ReefAudio();
const GRAVITY = 980;
const MAX_BALLS = 3;

function makeBall(x = TABLE.launchX, y = TABLE.launchY) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    radius: TABLE.ballRadius,
    trail: [],
    ramp: null,
    rampCooldownUntil: 0,
    laneCooldowns: new Map(),
    launchedAt: 0,
    stillSince: 0,
  };
}

function makeFlipper(x, restAngle, activeAngle) {
  return {
    x,
    y: 690,
    length: 88,
    angle: restAngle,
    restAngle,
    activeAngle,
    pressed: false,
    angularVelocity: 0,
  };
}

const state = {
  mode: "attract",
  score: 0,
  best: 0,
  ballNumber: 1,
  multiplier: 1,
  charge: 0,
  charging: false,
  balls: [makeBall()],
  flippers: {
    left: makeFlipper(238, 0.48, -0.55),
    right: makeFlipper(452, Math.PI - 0.48, Math.PI + 0.55),
  },
  litRollovers: new Set(),
  litTargets: new Set(),
  bumperFlash: new Map(),
  targetFlash: new Map(),
  rampFlash: new Map(),
  bumperCooldowns: new Map(),
  popups: [],
  particles: [],
  message: "READY WHEN YOU ARE",
  subMessage: "Light REEF, complete CORAL!, ride the ramps",
  combo: 0,
  lastRamp: null,
  ballSaveUsed: false,
  skillShotArmed: false,
  pearlLit: false,
  pearlCooldownUntil: 0,
  multiballAwarded: false,
  soundOn: true,
  stats: {
    bumperHits: 0,
    rampHits: 0,
    targetHits: 0,
    maxCombo: 1,
  },
};

const pointerActions = new Map();
let previousTime = performance.now();

function setMessage(message, subMessage = "") {
  state.message = message;
  state.subMessage = subMessage;
}

function addPopup(x, y, text, color = "#24e6ff", size = 20) {
  state.popups.push({ x, y, text, color, size, life: 1 });
  if (state.popups.length > 14) state.popups.shift();
}

function burst(x, y, color, count = 14) {
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 + Math.random() * 0.35;
    const speed = 70 + Math.random() * 190;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      radius: 2 + Math.random() * 3,
      color,
      life: 0.75 + Math.random() * 0.35,
    });
  }
}

function addScore(basePoints, x, y, color = "#24e6ff", size = 20) {
  const points = basePoints * state.multiplier;
  state.score += points;
  state.best = Math.max(state.best, state.score);
  addPopup(x, y, `+${points.toLocaleString("en-US")}`, color, size);
  return points;
}

function resetGame() {
  state.mode = "ready";
  state.score = 0;
  state.ballNumber = 1;
  state.multiplier = 1;
  state.charge = 0;
  state.charging = false;
  state.balls = [makeBall()];
  state.litRollovers.clear();
  state.litTargets.clear();
  state.popups = [];
  state.particles = [];
  state.combo = 0;
  state.lastRamp = null;
  state.ballSaveUsed = false;
  state.skillShotArmed = false;
  state.pearlLit = false;
  state.pearlCooldownUntil = 0;
  state.multiballAwarded = false;
  state.stats = { bumperHits: 0, rampHits: 0, targetHits: 0, maxCombo: 1 };
  setMessage("BALL 1 READY", "Hold Space, release in the bright zone for a skill shot");
}

function prepareNextBall() {
  state.mode = "ready";
  state.charge = 0;
  state.charging = false;
  state.balls = [makeBall()];
  state.multiplier = 1;
  state.combo = 0;
  state.lastRamp = null;
  state.ballSaveUsed = false;
  state.skillShotArmed = false;
  state.pearlLit = false;
  state.pearlCooldownUntil = 0;
  state.litRollovers.clear();
  setMessage(`BALL ${state.ballNumber} READY`, "Hold Space to charge the plunger");
}

function startOrRestart() {
  audio.unlock();
  if (state.mode === "attract" || state.mode === "gameover") resetGame();
}

function beginCharge() {
  audio.unlock();
  if (state.mode === "attract" || state.mode === "gameover") {
    resetGame();
    return;
  }
  if (state.mode !== "ready") return;
  state.charging = true;
}

function releaseCharge() {
  if (state.mode !== "ready" || !state.charging) return;
  const ball = state.balls[0];
  const power = Math.max(0.18, state.charge);
  ball.vx = 0;
  ball.vy = -(980 + power * 540);
  ball.launchedAt = performance.now();
  state.mode = "playing";
  state.charging = false;
  state.skillShotArmed = power >= 0.66 && power <= 0.84;
  setMessage(
    state.skillShotArmed ? "SKILL SHOT ARMED" : "BALL IN PLAY",
    state.skillShotArmed ? "Hit a lane or target for 10,000" : "Aim for REEF lanes and both ramps",
  );
  audio.launch(power);
  state.charge = 0;
}

function pressFlipper(side, pressed) {
  const flipper = state.flippers[side];
  if (pressed && !flipper.pressed) audio.flipper();
  flipper.pressed = pressed;
}

function togglePause() {
  if (state.mode === "playing" || state.mode === "ready") {
    state.previousMode = state.mode;
    state.mode = "paused";
    setMessage("PAUSED", "Press P to return to the reef");
  } else if (state.mode === "paused") {
    state.mode = state.previousMode || "playing";
    setMessage("BACK IN PLAY", "Keep the ball alive");
  }
}

function awardSkillShot(x, y) {
  if (!state.skillShotArmed) return;
  state.skillShotArmed = false;
  addScore(10000, x, y - 28, "#ffe45e", 27);
  setMessage("SKILL SHOT!", "10,000 point launch bonus");
  burst(x, y, "#ffe45e", 24);
  audio.fanfare();
}

function completeRolloverSet() {
  state.litRollovers.clear();
  state.multiplier = Math.min(5, state.multiplier + 1);
  setMessage("REEF LIT!", `Scoring multiplier is now ×${state.multiplier}`);
  burst(TABLE.centerX, 112, "#ffe45e", 34);
  audio.fanfare();
}

function completeTargetSet(x, y) {
  if (state.multiballAwarded) return;
  state.multiballAwarded = true;
  addScore(25000, x, y - 42, "#39ffb0", 30);
  const extra = makeBall(TABLE.centerX, 330);
  extra.vx = state.balls[0]?.vx >= 0 ? -260 : 260;
  extra.vy = -180;
  extra.launchedAt = performance.now();
  state.balls.push(extra);
  setMessage("CORAL MULTIBALL!", "Two balls in play · 25,000 jackpot");
  burst(TABLE.centerX, 330, "#39ffb0", 42);
  audio.fanfare();
}

function captureRamp(ball, ramp, now) {
  ball.ramp = { ramp, progress: 0, duration: 0.82 };
  ball.vx = 0;
  ball.vy = 0;
  state.rampFlash.set(ramp.id, now);
  state.stats.rampHits += 1;
  state.combo = state.lastRamp && state.lastRamp !== ramp.id ? state.combo + 1 : 1;
  state.lastRamp = ramp.id;
  state.stats.maxCombo = Math.max(state.stats.maxCombo, state.combo);
  const comboBonus = (state.combo - 1) * 2500;
  addScore(ramp.points + comboBonus, ramp.entry.x, ramp.entry.y - 48, ramp.color, 26);
  setMessage(
    state.combo > 1 ? `RAMP COMBO ×${state.combo}` : ramp.name,
    state.combo > 1 ? "Alternate ramps to keep the combo growing" : "Ride the other ramp next for a combo",
  );
  burst(ramp.entry.x, ramp.entry.y, ramp.color, 22);
  audio.ramp();
}

function updateRampBall(ball, dt, now) {
  const ride = ball.ramp;
  ride.progress += dt / ride.duration;
  const amount = clamp(ride.progress, 0, 1);
  const point = quadraticPoint(ride.ramp.entry, ride.ramp.control, ride.ramp.exit, amount);
  ball.x = point.x;
  ball.y = point.y - Math.sin(amount * Math.PI) * 12;
  if (ride.progress >= 1) {
    ball.x = ride.ramp.exit.x;
    ball.y = ride.ramp.exit.y;
    ball.vx = ride.ramp.exitVelocity.x;
    ball.vy = ride.ramp.exitVelocity.y;
    ball.ramp = null;
    ball.rampCooldownUntil = now + 1100;
  }
}

function collideWithFlipper(ball, flipper) {
  const tipX = flipper.x + Math.cos(flipper.angle) * flipper.length;
  const tipY = flipper.y + Math.sin(flipper.angle) * flipper.length;
  const hit = collideWithSegment(
    ball,
    { x1: flipper.x, y1: flipper.y, x2: tipX, y2: tipY, bounce: 0.38 },
    9,
  );
  if (!hit) return;
  const distanceFromPivot = hit.amount * flipper.length;
  const tangentX = -Math.sin(flipper.angle);
  const tangentY = Math.cos(flipper.angle);
  const surfaceSpeed = flipper.angularVelocity * distanceFromPivot;
  if (flipper.pressed && Math.abs(surfaceSpeed) > 80) {
    ball.vx += tangentX * surfaceSpeed * 0.62;
    ball.vy += tangentY * surfaceSpeed * 0.62;
    if (ball.y < flipper.y + 28) ball.vy = Math.min(ball.vy, -500 - distanceFromPivot * 2.2);
  }
}

function handleBumper(ball, bumper, now) {
  const hit = collideWithCircle(ball, bumper);
  if (!hit) return;
  reflectBall(ball, hit.nx, hit.ny, 0.52);
  ball.vx += hit.nx * 455;
  ball.vy += hit.ny * 455;
  const cooldownKey = bumper.id;
  if (now < (state.bumperCooldowns.get(cooldownKey) ?? 0)) return;
  state.bumperCooldowns.set(cooldownKey, now + 130);
  state.bumperFlash.set(bumper.id, now);
  state.stats.bumperHits += 1;
  addScore(Number(bumper.label), bumper.x, bumper.y - 48, bumper.color, 20);
  burst(ball.x, ball.y, bumper.color, 12);
  audio.bumper(state.stats.bumperHits % 5);
}

function handleTarget(ball, target, now) {
  const hit = collideWithCircle(ball, target);
  if (!hit) return;
  reflectBall(ball, hit.nx, hit.ny, 0.74);
  ball.vx += hit.nx * 90;
  ball.vy += hit.ny * 90;
  if (now < (state.targetFlash.get(target.id) ?? 0) + 180) return;
  state.targetFlash.set(target.id, now);
  state.stats.targetHits += 1;
  const newlyLit = !state.litTargets.has(target.id);
  state.litTargets.add(target.id);
  addScore(newlyLit ? 1000 : 350, target.x, target.y - 30, target.color, 19);
  burst(target.x, target.y, target.color, 14);
  audio.target();
  awardSkillShot(target.x, target.y);
  if (state.litTargets.size === TARGETS.length) completeTargetSet(target.x, target.y);
  else if (newlyLit) {
    setMessage(`CORAL TARGET ${state.litTargets.size} / 6`, "Complete CORAL! to start multiball");
  }
}

function handlePearlTarget(ball, now) {
  const hit = collideWithCircle(ball, PEARL_TARGET);
  if (!hit) return;
  reflectBall(ball, hit.nx, hit.ny, 0.78);
  ball.vx += hit.nx * 150;
  ball.vy += hit.ny * 150;
  if (now < state.pearlCooldownUntil) return;
  state.pearlCooldownUntil = now + 700;
  state.pearlLit = true;
  addScore(PEARL_TARGET.points, PEARL_TARGET.x, PEARL_TARGET.y - 46, "#ffe45e", 25);
  setMessage("PEARL HIT!", "Center target pays 2,500 before multiplier");
  burst(PEARL_TARGET.x, PEARL_TARGET.y, "#ffe45e", 24);
  audio.target();
  awardSkillShot(PEARL_TARGET.x, PEARL_TARGET.y);
}

function handleRollover(ball, lane, now) {
  const dx = ball.x - lane.x;
  const dy = ball.y - lane.y;
  if (dx * dx + dy * dy > lane.radius * lane.radius) return;
  if (now < (ball.laneCooldowns.get(lane.id) ?? 0)) return;
  ball.laneCooldowns.set(lane.id, now + 900);
  const newlyLit = !state.litRollovers.has(lane.id);
  state.litRollovers.add(lane.id);
  addScore(750, lane.x, lane.y + 42, "#ffe45e", 19);
  burst(lane.x, lane.y, "#ffe45e", 10);
  audio.target();
  awardSkillShot(lane.x, lane.y);
  if (state.litRollovers.size === ROLLOVERS.length) completeRolloverSet();
  else if (newlyLit) {
    setMessage(`REEF LANE ${state.litRollovers.size} / 4`, "Light all four lanes to raise the multiplier");
  }
}

function handleSlingshot(ball, sling) {
  const [a, b, c] = sling.points;
  const edges = [
    { x1: a.x, y1: a.y, x2: b.x, y2: b.y, bounce: 0.42, active: true },
    { x1: b.x, y1: b.y, x2: c.x, y2: c.y, bounce: 0.55, active: false },
    { x1: c.x, y1: c.y, x2: a.x, y2: a.y, bounce: 0.55, active: false },
  ];
  for (const edge of edges) {
    const hit = collideWithSegment(ball, edge, 4);
    if (hit && edge.active && hit.approach < -35) {
      ball.vx += sling.kickX;
      ball.vy += sling.kickY;
      addScore(250, (a.x + b.x + c.x) / 3, 540, "#ff4fa3", 18);
      burst(ball.x, ball.y, "#ff4fa3", 10);
      audio.bumper(2);
    }
  }
}

function stepBall(ball, dt, now) {
  if (ball.ramp) {
    updateRampBall(ball, dt, now);
    return;
  }

  ball.vy += GRAVITY * dt;
  ball.vx *= 1 - 0.045 * dt;
  ball.vy *= 1 - 0.012 * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 1680) {
    ball.vx = (ball.vx / speed) * 1680;
    ball.vy = (ball.vy / speed) * 1680;
  }
  const previousX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // One-way launch gate: a launched ball may leave the lane, but a ball in
  // play cannot fall back into it and bounce on the plunger forever.
  if (previousX < 632 && ball.x >= 632 && ball.y > 205 && ball.y < 365 && ball.vx > 0) {
    ball.x = 632 - ball.radius;
    ball.vx = -Math.abs(ball.vx) * 0.68;
  }

  for (const wall of WALLS) collideWithSegment(ball, wall, 5);
  for (const post of POSTS) {
    const hit = collideWithCircle(ball, post);
    if (hit) reflectBall(ball, hit.nx, hit.ny, 0.84);
  }
  for (const bumper of BUMPERS) handleBumper(ball, bumper, now);
  for (const target of TARGETS) handleTarget(ball, target, now);
  handlePearlTarget(ball, now);
  for (const lane of ROLLOVERS) handleRollover(ball, lane, now);
  for (const sling of SLINGSHOTS) handleSlingshot(ball, sling);
  collideWithFlipper(ball, state.flippers.left);
  collideWithFlipper(ball, state.flippers.right);

  if (now > ball.rampCooldownUntil && ball.vy < -120) {
    for (const ramp of RAMPS) {
      const dx = ball.x - ramp.entry.x;
      const dy = ball.y - ramp.entry.y;
      if (dx * dx + dy * dy < 38 * 38) {
        captureRamp(ball, ramp, now);
        break;
      }
    }
  }

  if (ball.x > 632 && ball.y > 672 && ball.vy > 0) {
    ball.y = 672;
    ball.vy = -Math.max(1180, Math.abs(ball.vy) * 0.9);
    setMessage("PLUNGER SAVE", "The launch lane springs the ball back into play");
  }

  const currentSpeed = Math.hypot(ball.vx, ball.vy);
  if (currentSpeed < 28) {
    if (!ball.stillSince) ball.stillSince = now;
    if (now - ball.stillSince > 2500) {
      ball.vx += ball.x < TABLE.centerX ? 190 : -190;
      ball.vy = -330;
      ball.stillSince = 0;
      setMessage("REEF CURRENT", "A gentle current frees a resting ball");
    }
  } else {
    ball.stillSince = 0;
  }
}

function handleDrain(now) {
  const drained = state.balls.filter((ball) => ball.y > TABLE.drainY && ball.x < 632);
  if (!drained.length) return;
  state.balls = state.balls.filter((ball) => !drained.includes(ball));
  audio.drain();
  if (state.balls.length) {
    setMessage("MULTIBALL CONTINUES", `${state.balls.length} ball${state.balls.length === 1 ? "" : "s"} still in play`);
    return;
  }

  const launchedAt = drained[0].launchedAt;
  if (!state.ballSaveUsed && launchedAt && now - launchedAt < 9000) {
    state.ballSaveUsed = true;
    state.mode = "ready";
    state.balls = [makeBall()];
    setMessage("BALL SAVED", "Launch again — the reef gives you one save");
    return;
  }

  if (state.ballNumber >= MAX_BALLS) {
    state.mode = "gameover";
    state.best = Math.max(state.best, state.score);
    setMessage("GAME OVER", "Press Enter to play again");
  } else {
    state.ballNumber += 1;
    prepareNextBall();
  }
}

function updateFlippers(dt) {
  for (const flipper of Object.values(state.flippers)) {
    const target = flipper.pressed ? flipper.activeAngle : flipper.restAngle;
    const difference = target - flipper.angle;
    const maximumStep = 30 * dt;
    const step = clamp(difference, -maximumStep, maximumStep);
    flipper.angle += step;
    flipper.angularVelocity = dt > 0 ? step / dt : 0;
  }
}

function updateEffects(dt) {
  for (const popup of state.popups) {
    popup.y -= 42 * dt;
    popup.life -= dt * 0.82;
  }
  state.popups = state.popups.filter((popup) => popup.life > 0);
  for (const particle of state.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 260 * dt;
    particle.life -= dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
}

function update(now) {
  const dt = Math.min(0.033, Math.max(0, (now - previousTime) / 1000));
  previousTime = now;
  updateFlippers(dt);
  updateEffects(dt);

  if (state.mode === "ready" && state.charging) {
    state.charge = clamp(state.charge + dt / 1.12, 0, 1);
  }

  if (state.mode === "playing") {
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
    const step = dt / steps;
    for (let index = 0; index < steps; index += 1) {
      for (const ball of state.balls) stepBall(ball, step, now);
      for (let first = 0; first < state.balls.length; first += 1) {
        for (let second = first + 1; second < state.balls.length; second += 1) {
          collideBalls(state.balls[first], state.balls[second]);
        }
      }
    }
    handleDrain(now);
  }

  for (const ball of state.balls) {
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 14) ball.trail.shift();
  }

  const statusText = [
    `mode=${state.mode}`,
    `score=${state.score}`,
    `ball=${state.ballNumber}`,
    `ballsInPlay=${state.balls.length}`,
    `multiplier=${state.multiplier}`,
    `ramps=${state.stats.rampHits}`,
    `targets=${state.litTargets.size}`,
    `message=${state.message}`,
  ].join(" ");
  if (statusElement && statusElement.textContent !== statusText) {
    statusElement.textContent = statusText;
  }

  drawGame(ctx, state, now);
  requestAnimationFrame(update);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * TABLE.width,
    y: ((event.clientY - rect.top) / rect.height) * TABLE.height,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  audio.unlock();
  const point = canvasPoint(event);
  const button = PANEL_BUTTONS.find((item) =>
    point.x >= item.x &&
    point.x <= item.x + item.width &&
    point.y >= item.y &&
    point.y <= item.y + item.height,
  );
  if (button?.id === "launch") {
    pointerActions.set(event.pointerId, "launch");
    beginCharge();
  } else if (button?.id === "pause") {
    pointerActions.set(event.pointerId, "pause");
    togglePause();
  } else if (button?.id === "sound") {
    pointerActions.set(event.pointerId, "sound");
    state.soundOn = audio.toggle();
    setMessage(state.soundOn ? "SOUND ON" : "SOUND OFF", "Press M to toggle sound");
  } else if (point.x < TABLE.centerX) {
    pointerActions.set(event.pointerId, "left");
    pressFlipper("left", true);
  } else if (point.x < 712) {
    pointerActions.set(event.pointerId, "right");
    pressFlipper("right", true);
  }
  canvas.setPointerCapture(event.pointerId);
});

function releasePointer(event) {
  const action = pointerActions.get(event.pointerId);
  pointerActions.delete(event.pointerId);
  if (action === "left") pressFlipper("left", false);
  if (action === "right") pressFlipper("right", false);
  if (action === "launch") releaseCharge();
}

canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", releasePointer);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if ([" ", "arrowleft", "arrowright", "arrowdown", "/"].includes(key)) event.preventDefault();
  if (event.repeat) return;
  if (key === "z" || key === "a" || key === "arrowleft") pressFlipper("left", true);
  if (key === "/" || key === "d" || key === "arrowright") pressFlipper("right", true);
  if (key === " " || key === "arrowdown") beginCharge();
  if (key === "enter") startOrRestart();
  if (key === "p") togglePause();
  if (key === "m") {
    state.soundOn = audio.toggle();
    setMessage(state.soundOn ? "SOUND ON" : "SOUND OFF", "Press M to toggle sound");
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === "z" || key === "a" || key === "arrowleft") pressFlipper("left", false);
  if (key === "/" || key === "d" || key === "arrowright") pressFlipper("right", false);
  if (key === " " || key === "arrowdown") releaseCharge();
});

requestAnimationFrame(update);
