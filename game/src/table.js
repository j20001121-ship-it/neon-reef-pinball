export const TABLE = {
  width: 1120,
  height: 780,
  playLeft: 46,
  playRight: 700,
  centerX: 345,
  drainY: 766,
  ballRadius: 11,
  launchX: 657,
  launchY: 684,
};

export const WALLS = [
  { x1: 58, y1: 188, x2: 58, y2: 606, bounce: 0.72 },
  { x1: 58, y1: 188, x2: 138, y2: 86, bounce: 0.72 },
  { x1: 138, y1: 86, x2: 286, y2: 52, bounce: 0.72 },
  { x1: 286, y1: 52, x2: 500, y2: 52, bounce: 0.72 },
  { x1: 500, y1: 52, x2: 622, y2: 104, bounce: 0.72 },
  { x1: 622, y1: 104, x2: 682, y2: 220, bounce: 0.72 },
  { x1: 682, y1: 220, x2: 682, y2: 712, bounce: 0.72 },
  { x1: 632, y1: 258, x2: 632, y2: 692, bounce: 0.7 },
  { x1: 632, y1: 258, x2: 596, y2: 318, bounce: 0.7 },
  { x1: 58, y1: 606, x2: 196, y2: 704, bounce: 0.68 },
  { x1: 632, y1: 606, x2: 494, y2: 704, bounce: 0.68 },
  { x1: 118, y1: 574, x2: 214, y2: 676, bounce: 0.62 },
  { x1: 572, y1: 574, x2: 476, y2: 676, bounce: 0.62 },
  { x1: 118, y1: 574, x2: 118, y2: 500, bounce: 0.62 },
  { x1: 572, y1: 574, x2: 572, y2: 500, bounce: 0.62 },
];

export const BUMPERS = [
  { id: "pearl", x: 205, y: 228, radius: 35, color: "#ff4fa3", label: "100" },
  { id: "moon", x: 345, y: 176, radius: 38, color: "#ffe45e", label: "150" },
  { id: "wave", x: 485, y: 228, radius: 35, color: "#24e6ff", label: "100" },
];

export const TARGETS = [
  { id: "coral-1", x: 104, y: 338, radius: 17, color: "#ff7a59", label: "C" },
  { id: "coral-2", x: 104, y: 392, radius: 17, color: "#ffb84d", label: "O" },
  { id: "coral-3", x: 104, y: 446, radius: 17, color: "#ff4fa3", label: "R" },
  { id: "shell-1", x: 586, y: 338, radius: 17, color: "#24e6ff", label: "A" },
  { id: "shell-2", x: 586, y: 392, radius: 17, color: "#7c5cff", label: "L" },
  { id: "shell-3", x: 586, y: 446, radius: 17, color: "#39ffb0", label: "!" },
];

export const ROLLOVERS = [
  { id: "R", x: 190, y: 104, radius: 24 },
  { id: "E1", x: 282, y: 88, radius: 24 },
  { id: "E2", x: 374, y: 88, radius: 24 },
  { id: "F", x: 466, y: 104, radius: 24 },
];

export const SLINGSHOTS = [
  {
    id: "left-sling",
    points: [
      { x: 142, y: 522 },
      { x: 226, y: 596 },
      { x: 142, y: 620 },
    ],
    kickX: 330,
    kickY: -250,
  },
  {
    id: "right-sling",
    points: [
      { x: 548, y: 522 },
      { x: 464, y: 596 },
      { x: 548, y: 620 },
    ],
    kickX: -330,
    kickY: -250,
  },
];

export const PEARL_TARGET = {
  id: "pearl-target",
  x: 345,
  y: 368,
  radius: 24,
  points: 2500,
};

export const POSTS = [
  { x: 118, y: 574, radius: 9 },
  { x: 572, y: 574, radius: 9 },
  { x: 345, y: 292, radius: 10 },
  { x: 160, y: 300, radius: 8 },
  { x: 530, y: 300, radius: 8 },
];

export const RAMPS = [
  {
    id: "left-ramp",
    name: "REEF RAMP",
    entry: { x: 178, y: 478 },
    control: { x: 82, y: 252 },
    exit: { x: 292, y: 126 },
    exitVelocity: { x: 250, y: 120 },
    color: "#24e6ff",
    points: 5000,
  },
  {
    id: "right-ramp",
    name: "TIDE RAMP",
    entry: { x: 512, y: 478 },
    control: { x: 608, y: 252 },
    exit: { x: 398, y: 126 },
    exitVelocity: { x: -250, y: 120 },
    color: "#ff4fa3",
    points: 5000,
  },
];
