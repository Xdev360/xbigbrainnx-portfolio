// Every number that shapes how things move. Tune here, nowhere else.
export const SPRING = {
  responsive: { m: 1, k: 380, c: 34 }, // follows a finger
  standard: { m: 1, k: 260, c: 28 }, // layout changes
  expressive: { m: 1, k: 180, c: 22 }, // characters and rewards
  sheet: { m: 1.1, k: 280, c: 32 }, // surfaces
  slow: { m: 1, k: 9, c: 6 }, // walking away
  soft: { m: 1, k: 90, c: 15 }, // slow followers: eyes, shadows
};
export const EASE = { enter: 'cubic-bezier(.16,1,.3,1)', standard: 'cubic-bezier(.4,0,.2,1)', exit: 'cubic-bezier(.4,0,1,1)' };
export const TIME = { press: 110, toggle: 190, small: 220, card: 320, screen: 340, morph: 420, reward: 900, breath: 4 };
// Orbit: a ring of badges around an invisible cylinder. Values are multiples of the viewport width W.
export const ORBIT = { radius: .55, persp: 2, badge: .46, dragPerItem: .34, project: .18, maxFlick: 4, backFade: .14 };
// Honeycomb with a lens that follows the finger.
export const LENS = { sigma: .20, min: .85, gain: .70, maxShift: .12, pack: .47, size: .86, passes: 4 };
// Podium: one on top, the rest falling away on both sides.
export const PODIUM = { dx: .37, dy: .17, dy2: .045, near: .50, far: .38 };
export const PRESS = .96;
export const BREATH = { x: .008, y: .015 };
