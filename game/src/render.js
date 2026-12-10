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

export const PANEL_BUTTONS = [
  { id: "launch", x: 748, y: 646, width: 150, height: 48, label: "LAUNCH" },
  { id: "pause", x: 912, y: 646, width: 72, height: 48, label: "PAUSE" },
  { id: "sound", x: 998, y: 646, width: 62, height: 48, label: "SOUND" },
];

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = "left", weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

function drawBackdrop(ctx, now) {
  const gradient = ctx.createLinearGradient(0, 0, TABLE.width, TABLE.height);
  gradient.addColorStop(0, "#061b38");
  gradient.addColorStop(0.52, "#031226");
  gradient.addColorStop(1, "#16082b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, TABLE.width, TABLE.height);

  ctx.save();
  ctx.globalAlpha = 0.13;
  for (let index = 0; index < 7; index += 1) {
    const x = 80 + index * 92;
    const sway = Math.sin(now / 1800 + index) * 18;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 42 + sway, 0);
    ctx.lineTo(x - 58 + sway, TABLE.height);
    ctx.lineTo(x - 118 + sway, TABLE.height);
    ctx.closePath();
    ctx.fillStyle = index % 2 ? "#24e6ff" : "#7c5cff";
    ctx.fill();
  }
  ctx.restore();

  for (let index = 0; index < 54; index += 1) {
    const seed = index * 73.17;
    const x = 58 + ((seed * 19) % 620);
    const rise = (now / (34 + (index % 7) * 5) + seed) % 760;
    const y = 760 - rise;
    const radius = 1.4 + (index % 5) * 0.55;
    ctx.beginPath();
    ctx.arc(x + Math.sin(now / 900 + index) * 5, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(160, 244, 255, 0.28)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawTableShell(ctx) {
  ctx.save();
  ctx.shadowColor = "rgba(36, 230, 255, 0.45)";
  ctx.shadowBlur = 24;
  roundedRect(ctx, 30, 24, 682, 732, 42);
  ctx.fillStyle = "rgba(3, 24, 48, 0.88)";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#24e6ff";
  ctx.stroke();
  roundedRect(ctx, 42, 36, 658, 708, 34);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255, 79, 163, 0.72)";
  ctx.stroke();
  ctx.restore();

  const floor = ctx.createRadialGradient(345, 330, 40, 345, 390, 520);
  floor.addColorStop(0, "rgba(23, 105, 145, 0.52)");
  floor.addColorStop(0.58, "rgba(8, 48, 88, 0.42)");
  floor.addColorStop(1, "rgba(25, 8, 58, 0.58)");
  ctx.fillStyle = floor;
  roundedRect(ctx, 48, 42, 646, 696, 32);
  ctx.fill();

  drawCoral(ctx, 82, 690, "#ff4fa3", 0.9);
  drawCoral(ctx, 604, 694, "#ff7a59", 0.78);
  drawCoral(ctx, 92, 258, "#7c5cff", 0.58);
  drawCoral(ctx, 596, 258, "#39ffb0", 0.54);
}

function drawCoral(ctx, x, y, color, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.globalAlpha = 0.72;
  const branches = [
    [0, 0, -4, -52, 7],
    [-3, -28, -28, -58, 6],
    [-2, -38, 24, -70, 6],
    [-18, -44, -38, -72, 5],
    [14, -54, 36, -86, 5],
  ];
  for (const [x1, y1, x2, y2, width] of branches) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2 + 5, (y1 + y2) / 2, x2, y2);
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x2, y2, width * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function rampPath(ctx, ramp) {
  ctx.beginPath();
  ctx.moveTo(ramp.entry.x, ramp.entry.y);
  ctx.quadraticCurveTo(ramp.control.x, ramp.control.y, ramp.exit.x, ramp.exit.y);
}

function drawRamps(ctx, state, now) {
  for (const ramp of RAMPS) {
    const flashing = now - (state.rampFlash.get(ramp.id) ?? -9999) < 650;
    ctx.save();
    ctx.lineCap = "round";
    rampPath(ctx, ramp);
    ctx.strokeStyle = "rgba(2, 10, 28, 0.72)";
    ctx.lineWidth = 42;
    ctx.stroke();
    rampPath(ctx, ramp);
    ctx.strokeStyle = flashing ? "#ffffff" : ramp.color;
    ctx.globalAlpha = flashing ? 0.9 : 0.48;
    ctx.lineWidth = 30;
    ctx.stroke();
    ctx.globalAlpha = 1;
    rampPath(ctx, ramp);
    ctx.strokeStyle = "rgba(255,255,255,0.82)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 14]);
    ctx.lineDashOffset = -now / 28;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(ramp.entry.x, ramp.entry.y, 27, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(2, 16, 36, 0.9)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = ramp.color;
    ctx.stroke();
    text(ctx, "▲", ramp.entry.x, ramp.entry.y - 2, 25, "#ffffff", "center", 900);
    const labelX = ramp.entry.x < TABLE.centerX ? ramp.entry.x + 58 : ramp.entry.x - 58;
    roundedRect(ctx, labelX - 52, ramp.entry.y - 25, 104, 50, 14);
    ctx.fillStyle = "rgba(2, 16, 36, 0.88)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ramp.color;
    ctx.stroke();
    text(ctx, ramp.name, labelX, ramp.entry.y - 11, 14, ramp.color, "center", 900);
    text(ctx, "5,000", labelX, ramp.entry.y + 12, 15, "#ffffff", "center", 900);
    ctx.restore();
  }
}

function drawWalls(ctx) {
  ctx.save();
  ctx.lineCap = "round";
  for (const wall of WALLS) {
    ctx.beginPath();
    ctx.moveTo(wall.x1, wall.y1);
    ctx.lineTo(wall.x2, wall.y2);
    ctx.strokeStyle = "rgba(1, 8, 24, 0.82)";
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wall.x1, wall.y1);
    ctx.lineTo(wall.x2, wall.y2);
    ctx.strokeStyle = "#bffcff";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wall.x1, wall.y1);
    ctx.lineTo(wall.x2, wall.y2);
    ctx.strokeStyle = "rgba(36, 230, 255, 0.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawRollovers(ctx, state) {
  for (const lane of ROLLOVERS) {
    const lit = state.litRollovers.has(lane.id);
    ctx.save();
    ctx.beginPath();
    ctx.arc(lane.x, lane.y, 23, 0, Math.PI * 2);
    ctx.fillStyle = lit ? "#ffe45e" : "rgba(4, 28, 54, 0.88)";
    ctx.shadowColor = lit ? "#ffe45e" : "transparent";
    ctx.shadowBlur = lit ? 22 : 0;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = lit ? "#ffffff" : "#24e6ff";
    ctx.stroke();
    text(ctx, lane.id[0], lane.x, lane.y + 1, 22, lit ? "#231600" : "#bffcff", "center", 950);
    ctx.restore();
  }
}

function drawBumpers(ctx, state, now) {
  for (const bumper of BUMPERS) {
    const flashAge = now - (state.bumperFlash.get(bumper.id) ?? -9999);
    const pulse = flashAge < 260 ? 1 + (1 - flashAge / 260) * 0.16 : 1;
    ctx.save();
    ctx.translate(bumper.x, bumper.y);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = bumper.color;
    ctx.shadowBlur = flashAge < 300 ? 34 : 16;
    const gradient = ctx.createRadialGradient(-12, -14, 4, 0, 0, bumper.radius + 8);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.28, bumper.color);
    gradient.addColorStop(1, "#16082b");
    ctx.beginPath();
    ctx.arc(0, 0, bumper.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, bumper.radius * 0.62, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.lineWidth = 3;
    ctx.stroke();
    text(ctx, bumper.label, 0, 1, 18, "#ffffff", "center", 950);
    ctx.restore();
  }
}

function drawTargets(ctx, state, now) {
  for (const target of TARGETS) {
    const lit = state.litTargets.has(target.id);
    const flashing = now - (state.targetFlash.get(target.id) ?? -9999) < 300;
    ctx.save();
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
    ctx.fillStyle = lit || flashing ? target.color : "rgba(5, 28, 54, 0.92)";
    ctx.shadowColor = target.color;
    ctx.shadowBlur = lit || flashing ? 22 : 5;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    text(ctx, target.label, target.x, target.y + 1, 17, lit ? "#071326" : "#ffffff", "center", 950);
    ctx.restore();
  }
}

function drawSlingshotsAndPosts(ctx) {
  for (const sling of SLINGSHOTS) {
    ctx.beginPath();
    sling.points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    const gradient = ctx.createLinearGradient(sling.points[0].x, 520, sling.points[1].x, 625);
    gradient.addColorStop(0, "#7c5cff");
    gradient.addColorStop(1, "#ff4fa3");
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    const centerX = sling.points.reduce((sum, point) => sum + point.x, 0) / 3;
    text(ctx, "250", centerX, 578, 15, "#ffffff", "center", 900);
  }

  for (const post of POSTS) {
    ctx.beginPath();
    ctx.arc(post.x, post.y, post.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe45e";
    ctx.shadowColor = "#ffe45e";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  }
}

function drawFlipper(ctx, flipper) {
  const tipX = flipper.x + Math.cos(flipper.angle) * flipper.length;
  const tipY = flipper.y + Math.sin(flipper.angle) * flipper.length;
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = flipper.pressed ? "#ffe45e" : "#24e6ff";
  ctx.shadowBlur = flipper.pressed ? 24 : 12;
  ctx.beginPath();
  ctx.moveTo(flipper.x, flipper.y);
  ctx.lineTo(tipX, tipY);
  ctx.strokeStyle = "#071326";
  ctx.lineWidth = 27;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(flipper.x, flipper.y);
  ctx.lineTo(tipX, tipY);
  const gradient = ctx.createLinearGradient(flipper.x, flipper.y, tipX, tipY);
  gradient.addColorStop(0, "#ffe45e");
  gradient.addColorStop(1, "#ff4fa3");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 19;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(flipper.x, flipper.y, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(flipper.x, flipper.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#071326";
  ctx.fill();
  ctx.restore();
}

function drawCenterReef(ctx, state, now) {
  ctx.save();
  ctx.translate(TABLE.centerX, 392);
  for (const [radius, color, alpha] of [
    [142, "#24e6ff", 0.13],
    [112, "#ff4fa3", 0.11],
    [82, "#ffe45e", 0.1],
  ]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 18;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.rotate(Math.sin(now / 2600) * 0.04);
  ctx.beginPath();
  ctx.arc(0, -18, 58, Math.PI, 0);
  ctx.quadraticCurveTo(58, 28, 34, 22);
  ctx.quadraticCurveTo(18, 48, 0, 24);
  ctx.quadraticCurveTo(-18, 48, -34, 22);
  ctx.quadraticCurveTo(-58, 28, -58, -18);
  ctx.closePath();
  const jelly = ctx.createLinearGradient(0, -80, 0, 45);
  jelly.addColorStop(0, "rgba(255,255,255,0.34)");
  jelly.addColorStop(0.45, "rgba(255,79,163,0.28)");
  jelly.addColorStop(1, "rgba(124,92,255,0.16)");
  ctx.fillStyle = jelly;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let index = -2; index <= 2; index += 1) {
    ctx.beginPath();
    ctx.moveTo(index * 18, 28);
    ctx.bezierCurveTo(index * 24, 62, index * 8, 82, index * 20, 118);
    ctx.strokeStyle = index % 2 ? "rgba(36,230,255,0.38)" : "rgba(255,79,163,0.38)";
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  ctx.restore();

  const pearl = PEARL_TARGET;
  ctx.save();
  ctx.beginPath();
  ctx.arc(pearl.x, pearl.y, pearl.radius + 12, 0, Math.PI * 2);
  ctx.fillStyle = state.pearlLit ? "rgba(255,228,94,0.24)" : "rgba(36,230,255,0.13)";
  ctx.fill();
  const gradient = ctx.createRadialGradient(pearl.x - 8, pearl.y - 10, 2, pearl.x, pearl.y, pearl.radius + 4);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.5, state.pearlLit ? "#ffe45e" : "#bffcff");
  gradient.addColorStop(1, state.pearlLit ? "#ff7a59" : "#2477b8");
  ctx.beginPath();
  ctx.arc(pearl.x, pearl.y, pearl.radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.shadowColor = state.pearlLit ? "#ffe45e" : "#24e6ff";
  ctx.shadowBlur = 22;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  text(ctx, "2,500", pearl.x, pearl.y + 1, 15, "#071326", "center", 950);
  text(ctx, "PEARL", pearl.x, pearl.y + 48, 15, "#ffffff", "center", 950);
  ctx.restore();
}

function drawLaunchLane(ctx, state) {
  ctx.save();
  ctx.translate(657, 448);
  ctx.rotate(Math.PI / 2);
  text(ctx, "LAUNCH", 0, 0, 12, "#bffcff", "center", 900);
  ctx.restore();
  const meterX = 646;
  const meterY = 492;
  const meterHeight = 142;
  roundedRect(ctx, meterX, meterY, 22, meterHeight, 10);
  ctx.fillStyle = "rgba(2, 16, 36, 0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(191, 252, 255, 0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const filled = meterHeight * state.charge;
  if (filled > 2) {
    const gradient = ctx.createLinearGradient(0, meterY + meterHeight, 0, meterY);
    gradient.addColorStop(0, "#39ffb0");
    gradient.addColorStop(0.62, "#ffe45e");
    gradient.addColorStop(1, "#ff4fa3");
    roundedRect(ctx, meterX + 3, meterY + meterHeight - filled + 3, 16, Math.max(4, filled - 6), 7);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  const plungerY = 716 + state.charge * 18;
  ctx.beginPath();
  ctx.moveTo(657, 696);
  for (let index = 0; index < 5; index += 1) {
    ctx.lineTo(657 + (index % 2 ? -10 : 10), 700 + index * 4 + state.charge * 3);
  }
  ctx.lineTo(657, plungerY);
  ctx.strokeStyle = "#bffcff";
  ctx.lineWidth = 3;
  ctx.stroke();
  roundedRect(ctx, 638, plungerY, 38, 13, 6);
  ctx.fillStyle = "#ff4fa3";
  ctx.fill();
}

function drawBalls(ctx, state) {
  for (const ball of state.balls) {
    ball.trail.forEach((point, index) => {
      const amount = index / Math.max(1, ball.trail.length);
      ctx.beginPath();
      ctx.arc(point.x, point.y, ball.radius * amount * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(36, 230, 255, ${amount * 0.2})`;
      ctx.fill();
    });
    ctx.save();
    ctx.shadowColor = "rgba(255,255,255,0.85)";
    ctx.shadowBlur = 16;
    const gradient = ctx.createRadialGradient(ball.x - 4, ball.y - 5, 1, ball.x, ball.y, ball.radius + 3);
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.45, "#d8f7ff");
    gradient.addColorStop(0.78, "#7d9bb8");
    gradient.addColorStop(1, "#23364f");
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
  }
}

function drawEffects(ctx, state) {
  for (const particle of state.particles) {
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  for (const popup of state.popups) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, popup.life * 1.7);
    ctx.shadowColor = popup.color;
    ctx.shadowBlur = 12;
    text(ctx, popup.text, popup.x, popup.y, popup.size, "#ffffff", "center", 950);
    ctx.restore();
  }
}

function drawPanel(ctx, state) {
  roundedRect(ctx, 724, 24, 368, 732, 34);
  const gradient = ctx.createLinearGradient(724, 24, 1092, 756);
  gradient.addColorStop(0, "rgba(8, 42, 78, 0.96)");
  gradient.addColorStop(0.55, "rgba(5, 24, 54, 0.96)");
  gradient.addColorStop(1, "rgba(35, 10, 62, 0.97)");
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(125, 249, 255, 0.78)";
  ctx.stroke();

  text(ctx, "NEON REEF", 908, 66, 39, "#ffffff", "center", 950);
  text(ctx, "PINBALL", 908, 102, 25, "#24e6ff", "center", 950);

  text(ctx, "SCORE", 758, 142, 15, "#9eefff", "left", 900);
  text(ctx, state.score.toLocaleString("en-US"), 1058, 166, 43, "#ffe45e", "right", 950);
  text(ctx, `BEST ${Math.max(state.best, state.score).toLocaleString("en-US")}`, 1058, 196, 15, "#bffcff", "right", 800);

  drawStatBox(ctx, 748, 218, 154, 74, "BALL", `${Math.min(state.ballNumber, 3)} / 3`, "#24e6ff");
  drawStatBox(ctx, 914, 218, 144, 74, "MULTIPLIER", `×${state.multiplier}`, "#ff4fa3");

  text(ctx, "LIGHT R · E · E · F", 908, 322, 17, "#ffffff", "center", 900);
  ROLLOVERS.forEach((lane, index) => {
    const x = 812 + index * 64;
    const lit = state.litRollovers.has(lane.id);
    ctx.beginPath();
    ctx.arc(x, 356, 24, 0, Math.PI * 2);
    ctx.fillStyle = lit ? "#ffe45e" : "rgba(255,255,255,0.08)";
    ctx.shadowColor = lit ? "#ffe45e" : "transparent";
    ctx.shadowBlur = lit ? 18 : 0;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = lit ? "#ffffff" : "rgba(191,252,255,0.55)";
    ctx.stroke();
    text(ctx, lane.id[0], x, 357, 21, lit ? "#231600" : "#bffcff", "center", 950);
  });

  text(ctx, `CORAL TARGETS ${state.litTargets.size} / 6`, 908, 402, 17, "#ffffff", "center", 900);
  TARGETS.forEach((target, index) => {
    const x = 792 + index * 46;
    const lit = state.litTargets.has(target.id);
    ctx.beginPath();
    ctx.arc(x, 434, 18, 0, Math.PI * 2);
    ctx.fillStyle = lit ? target.color : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = lit ? "#ffffff" : "rgba(191,252,255,0.45)";
    ctx.stroke();
    text(ctx, target.label, x, 435, 15, lit ? "#071326" : "#bffcff", "center", 950);
  });

  roundedRect(ctx, 748, 468, 320, 74, 18);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.stroke();
  text(ctx, state.message, 908, 497, state.message.length > 24 ? 18 : 21, "#ffffff", "center", 950);
  text(ctx, state.subMessage, 908, 524, state.subMessage.length > 42 ? 12 : 14, "#bffcff", "center", 750);

  text(ctx, "Z / ←  LEFT", 758, 568, 16, "#dffbff", "left", 800);
  text(ctx, "/ / →  RIGHT", 758, 594, 16, "#dffbff", "left", 800);
  text(ctx, "SPACE  LAUNCH", 758, 620, 16, "#dffbff", "left", 800);
  text(ctx, `RAMPS ${state.stats.rampHits} · BUMPERS ${state.stats.bumperHits}`, 1058, 594, 14, "#9eefff", "right", 800);
  text(ctx, `BEST COMBO ×${Math.max(1, state.stats.maxCombo)}`, 1058, 620, 14, "#9eefff", "right", 800);

  for (const button of PANEL_BUTTONS) {
    const active = button.id === "sound" && state.soundOn;
    roundedRect(ctx, button.x, button.y, button.width, button.height, 15);
    ctx.fillStyle = button.id === "launch" ? "#ff4fa3" : active ? "#176b87" : "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,255,255,0.72)";
    ctx.stroke();
    const label = button.id === "launch" && state.mode === "attract"
      ? "START"
      : button.id === "launch" && state.mode === "gameover"
        ? "PLAY AGAIN"
        : button.label;
    text(ctx, label, button.x + button.width / 2, button.y + button.height / 2 + 1, 15, "#ffffff", "center", 950);
  }
  text(ctx, "CORAL! starts multiball · alternate ramps", 908, 724, 13, "rgba(191,252,255,0.72)", "center", 700);
}

function drawStatBox(ctx, x, y, width, height, label, value, color) {
  roundedRect(ctx, x, y, width, height, 18);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = color;
  ctx.stroke();
  text(ctx, label, x + width / 2, y + 20, 13, "#9eefff", "center", 900);
  text(ctx, value, x + width / 2, y + 49, 28, "#ffffff", "center", 950);
}

function drawOverlay(ctx, state) {
  if (state.mode === "playing" || state.mode === "ready") return;
  ctx.save();
  roundedRect(ctx, 92, 286, 506, 196, 28);
  ctx.fillStyle = "rgba(2, 12, 32, 0.84)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#24e6ff";
  ctx.stroke();

  if (state.mode === "attract") {
    text(ctx, "NEON REEF", 345, 340, 46, "#ffffff", "center", 950);
    text(ctx, "Light the reef. Ride both ramps. Chase the jackpot.", 345, 384, 19, "#bffcff", "center", 750);
    text(ctx, "PRESS SPACE OR CLICK START", 345, 432, 21, "#ffe45e", "center", 950);
  } else if (state.mode === "paused") {
    text(ctx, "PAUSED", 345, 352, 48, "#ffffff", "center", 950);
    text(ctx, "Press P or click PAUSE to continue", 345, 410, 20, "#bffcff", "center", 750);
  } else if (state.mode === "gameover") {
    text(ctx, "GAME OVER", 345, 330, 44, "#ffffff", "center", 950);
    text(ctx, `FINAL SCORE  ${state.score.toLocaleString("en-US")}`, 345, 378, 27, "#ffe45e", "center", 950);
    text(
      ctx,
      `Ramps ${state.stats.rampHits} · Bumpers ${state.stats.bumperHits} · Targets ${state.stats.targetHits}`,
      345,
      416,
      18,
      "#bffcff",
      "center",
      800,
    );
    text(ctx, "PRESS ENTER OR CLICK PLAY AGAIN", 345, 452, 19, "#39ffb0", "center", 950);
  }
  ctx.restore();
}

export function drawGame(ctx, state, now) {
  ctx.clearRect(0, 0, TABLE.width, TABLE.height);
  drawBackdrop(ctx, now);
  drawTableShell(ctx);
  drawCenterReef(ctx, state, now);
  drawRamps(ctx, state, now);
  drawRollovers(ctx, state);
  drawWalls(ctx);
  drawTargets(ctx, state, now);
  drawSlingshotsAndPosts(ctx);
  drawBumpers(ctx, state, now);
  drawLaunchLane(ctx, state);
  drawFlipper(ctx, state.flippers.left);
  drawFlipper(ctx, state.flippers.right);
  drawBalls(ctx, state);
  drawEffects(ctx, state);
  drawPanel(ctx, state);
  drawOverlay(ctx, state);
}
