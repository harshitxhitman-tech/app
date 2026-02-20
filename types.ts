
export interface GameState {
  score: number;
  distance: number;
  isGameOver: boolean;
  isPaused: boolean;
  speed: number;
}

export interface Position {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  pos: Position;
  width: number;
  height: number;
  color: string;
  type: 'player' | 'obstacle' | 'powerup';
}

export interface Commentary {
  text: string;
  timestamp: number;
}
