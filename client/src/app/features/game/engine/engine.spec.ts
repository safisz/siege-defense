import { CELL_SIZE, COLS, ROWS } from './config/rules.config';

// Notice there is no TestBed, canvas or network here. That is what a pure engine buys you.
describe('engine rules', () => {
  it('describes an 800 x 480 board', () => {
    expect(COLS * CELL_SIZE).toBe(800);
    expect(ROWS * CELL_SIZE).toBe(480);
  });
});
