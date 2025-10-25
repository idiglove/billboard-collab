export type Tool = 'pencil' | 'rectangle' | 'circle' | 'line';

export interface DrawEvent {
  type: 'draw' | 'shape';
  tool: Tool;
  color: string;
  lineWidth: number;
  points?: { x: number; y: number }[];
  startX?: number;
  startY?: number;
  endX?: number;
  endY?: number;
}

export interface ClearEvent {
  type: 'clear';
}

export type CanvasEvent = DrawEvent | ClearEvent;
