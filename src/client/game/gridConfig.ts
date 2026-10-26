import type { GridCoord, Direction, MoveResult } from './types';

export const GRID_COLS = 9;
export const GRID_ROWS = 9;
export const START_COL = 4;
export const START_ROW = 8;
export const DOOR_COL = 4;
export const DOOR_ROW = 0;

export const gridToWorld = (
  col: number,
  row: number,
  originX: number,
  originY: number,
  tileSize: number
): { x: number; y: number } => {
  return {
    x: originX + (col + 0.5) * tileSize,
    y: originY + (row + 0.5) * tileSize,
  };
};

export const calculateMove = (
  current: GridCoord,
  direction: Direction
): MoveResult => {
  let dx = 0;
  let dy = 0;

  if (direction === 'UP') {
    dy = -1;
  } else if (direction === 'DOWN') {
    dy = 1;
  } else if (direction === 'LEFT') {
    dx = -1;
  } else if (direction === 'RIGHT') {
    dx = 1;
  }

  // Doorway exit check: from top row middle column moving up
  if (current.col === DOOR_COL && current.row === DOOR_ROW && direction === 'UP') {
    return {
      valid: true,
      isExit: true,
      nextCoord: { col: DOOR_COL, row: DOOR_ROW - 1 },
    };
  }

  const targetCol = current.col + dx;
  const targetRow = current.row + dy;

  // Regular grid boundaries: 0..8
  if (
    targetCol < 0 ||
    targetCol >= GRID_COLS ||
    targetRow < 0 ||
    targetRow >= GRID_ROWS
  ) {
    return {
      valid: false,
      isExit: false,
      nextCoord: current,
    };
  }

  return {
    valid: true,
    isExit: false,
    nextCoord: { col: targetCol, row: targetRow },
  };
};
