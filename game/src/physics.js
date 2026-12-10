export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

export function length(x, y) {
  return Math.hypot(x, y);
}

export function closestPointOnSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const sizeSquared = dx * dx + dy * dy;
  const amount = sizeSquared === 0
    ? 0
    : clamp(((px - x1) * dx + (py - y1) * dy) / sizeSquared, 0, 1);
  return {
    x: x1 + dx * amount,
    y: y1 + dy * amount,
    amount,
  };
}

export function collideWithSegment(ball, segment, thickness = 5) {
  const nearest = closestPointOnSegment(
    ball.x,
    ball.y,
    segment.x1,
    segment.y1,
    segment.x2,
    segment.y2,
  );
  let nx = ball.x - nearest.x;
  let ny = ball.y - nearest.y;
  let distance = length(nx, ny);
  const minimumDistance = ball.radius + thickness;

  if (distance >= minimumDistance) return null;
  if (distance < 0.001) {
    const dx = segment.x2 - segment.x1;
    const dy = segment.y2 - segment.y1;
    const size = Math.max(1, length(dx, dy));
    nx = -dy / size;
    ny = dx / size;
    distance = 1;
  } else {
    nx /= distance;
    ny /= distance;
  }

  ball.x = nearest.x + nx * minimumDistance;
  ball.y = nearest.y + ny * minimumDistance;
  const approach = ball.vx * nx + ball.vy * ny;
  if (approach < 0) {
    const bounce = segment.bounce ?? 0.72;
    ball.vx -= (1 + bounce) * approach * nx;
    ball.vy -= (1 + bounce) * approach * ny;
  }
  return { nx, ny, x: nearest.x, y: nearest.y, amount: nearest.amount, approach };
}

export function collideWithCircle(ball, circle, padding = 0) {
  let nx = ball.x - circle.x;
  let ny = ball.y - circle.y;
  let distance = length(nx, ny);
  const minimumDistance = ball.radius + circle.radius + padding;
  if (distance >= minimumDistance) return null;
  if (distance < 0.001) {
    nx = 0;
    ny = -1;
    distance = 1;
  } else {
    nx /= distance;
    ny /= distance;
  }
  ball.x = circle.x + nx * minimumDistance;
  ball.y = circle.y + ny * minimumDistance;
  return { nx, ny, distance };
}

export function reflectBall(ball, nx, ny, bounce) {
  const approach = ball.vx * nx + ball.vy * ny;
  if (approach >= 0) return approach;
  ball.vx -= (1 + bounce) * approach * nx;
  ball.vy -= (1 + bounce) * approach * ny;
  return approach;
}

export function collideBalls(first, second) {
  let nx = second.x - first.x;
  let ny = second.y - first.y;
  let distance = length(nx, ny);
  const minimumDistance = first.radius + second.radius;
  if (distance >= minimumDistance || distance === 0) return;
  nx /= distance;
  ny /= distance;
  const overlap = (minimumDistance - distance) / 2;
  first.x -= nx * overlap;
  first.y -= ny * overlap;
  second.x += nx * overlap;
  second.y += ny * overlap;

  const relativeSpeed = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
  if (relativeSpeed >= 0) return;
  const impulse = -(1 + 0.88) * relativeSpeed / 2;
  first.vx -= impulse * nx;
  first.vy -= impulse * ny;
  second.vx += impulse * nx;
  second.vy += impulse * ny;
}

export function quadraticPoint(start, control, end, amount) {
  const inverse = 1 - amount;
  return {
    x: inverse * inverse * start.x + 2 * inverse * amount * control.x + amount * amount * end.x,
    y: inverse * inverse * start.y + 2 * inverse * amount * control.y + amount * amount * end.y,
  };
}
