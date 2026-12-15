/**
 * The shuffle state: four 32-bit words (sfc32). A game that knows nine of its cards must not be able
 * to work out the rest, so the state is 128 bits wide and a table's first state comes from its host's
 * own source of randomness, never from the clock.
 */
export type RngState = readonly [number, number, number, number];

/** What a caller may hand in: a full state, or one number (tests, the simulator, games saved before the state grew). */
export type RngSeed = number | readonly number[];

export interface RandomResult<T> {
  nextState: RngState;
  value: T;
}

const WARM_UP_ROUNDS = 12;

function step(state: RngState): { nextState: RngState; word: number } {
  let [a, b, c, d] = state;
  const word = (a + b + d) >>> 0;
  d = (d + 1) >>> 0;
  a = b ^ (b >>> 9);
  b = (c + (c << 3)) >>> 0;
  c = (c << 21) | (c >>> 11);
  c = (c + word) >>> 0;
  return { nextState: [a >>> 0, b, c, d], word };
}

/** Spreads one number over the four words (splitmix32), then runs the generator in. */
function fromNumber(seed: number): RngState {
  let x = seed >>> 0;
  const words: number[] = [];
  for (let index = 0; index < 4; index += 1) {
    x = (x + 0x9e3779b9) >>> 0;
    let z = x;
    z = Math.imul(z ^ (z >>> 16), 0x21f0aaad);
    z = Math.imul(z ^ (z >>> 15), 0x735a2d97);
    words.push((z ^ (z >>> 15)) >>> 0);
  }
  let state: RngState = [words[0], words[1], words[2], words[3]];
  for (let round = 0; round < WARM_UP_ROUNDS; round += 1) {
    state = step(state).nextState;
  }
  return state;
}

export function toRngState(seed: RngSeed): RngState {
  if (typeof seed === "number") {
    return fromNumber(seed);
  }
  if (seed.length !== 4 || seed.some((word) => !Number.isInteger(word))) {
    throw new Error("A shuffle seed is one number or four whole numbers.");
  }
  return [seed[0] >>> 0, seed[1] >>> 0, seed[2] >>> 0, seed[3] >>> 0];
}

/** A whole number from 0 up to, but never reaching, `bound`. */
export function nextRandomInt(state: RngState, bound: number): RandomResult<number> {
  const { nextState, word } = step(state);
  return { nextState, value: Math.floor((word / 0x100000000) * bound) };
}

export function shuffleWithSeed<T>(items: T[], seed: RngSeed): RandomResult<T[]> {
  const array = [...items];
  let state = toRngState(seed);

  for (let index = array.length - 1; index > 0; index -= 1) {
    const random = nextRandomInt(state, index + 1);
    state = random.nextState;
    [array[index], array[random.value]] = [array[random.value], array[index]];
  }

  return {
    nextState: state,
    value: array
  };
}
