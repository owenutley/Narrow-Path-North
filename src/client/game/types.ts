export type GridCoord = {
  col: number;
  row: number;
};

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type MoveResult = {
  valid: boolean;
  isExit: boolean;
  nextCoord: GridCoord;
};

export type StageState = {
  currentStage: number;
  isMoving: boolean;
  isTransitioning: boolean;
};
