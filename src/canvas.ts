import type { Tool, DrawEvent } from './types';

export class DrawingCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private isDrawing = false;
  private currentTool: Tool = 'pencil';
  private currentColor = '#000000';
  private currentLineWidth = 2;
  private startX = 0;
  private startY = 0;
  private points: { x: number; y: number }[] = [];
  private tempCanvas: HTMLCanvasElement;
  private tempCtx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    // Create temporary canvas for shape preview
    this.tempCanvas = document.createElement('canvas');
    this.tempCtx = this.tempCanvas.getContext('2d')!;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  private resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    this.tempCanvas.width = rect.width;
    this.tempCanvas.height = rect.height;
  }

  setTool(tool: Tool) {
    this.currentTool = tool;
  }

  setColor(color: string) {
    this.currentColor = color;
  }

  setLineWidth(width: number) {
    this.currentLineWidth = width;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  startDrawing(x: number, y: number) {
    this.isDrawing = true;
    this.startX = x;
    this.startY = y;
    this.points = [{ x, y }];

    if (this.currentTool === 'pencil') {
      this.ctx.beginPath();
      this.ctx.moveTo(x, y);
    } else {
      // Save current canvas state for shape preview
      this.tempCtx.clearRect(0, 0, this.tempCanvas.width, this.tempCanvas.height);
      this.tempCtx.drawImage(this.canvas, 0, 0);
    }
  }

  draw(x: number, y: number): DrawEvent | null {
    if (!this.isDrawing) return null;

    this.points.push({ x, y });

    if (this.currentTool === 'pencil') {
      this.ctx.strokeStyle = this.currentColor;
      this.ctx.lineWidth = this.currentLineWidth;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.lineTo(x, y);
      this.ctx.stroke();

      return {
        type: 'draw',
        tool: 'pencil',
        color: this.currentColor,
        lineWidth: this.currentLineWidth,
        points: [this.points[this.points.length - 2], this.points[this.points.length - 1]]
      };
    } else {
      // Preview shape
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(this.tempCanvas, 0, 0);
      this.drawShape(this.currentTool, this.startX, this.startY, x, y, this.currentColor, this.currentLineWidth);
      return null;
    }
  }

  stopDrawing(x: number, y: number): DrawEvent | null {
    if (!this.isDrawing) return null;
    this.isDrawing = false;

    if (this.currentTool !== 'pencil') {
      const event: DrawEvent = {
        type: 'shape',
        tool: this.currentTool,
        color: this.currentColor,
        lineWidth: this.currentLineWidth,
        startX: this.startX,
        startY: this.startY,
        endX: x,
        endY: y
      };
      return event;
    }

    return null;
  }

  drawRemote(event: DrawEvent) {
    console.log('Drawing remote event:', event);
    if (event.type === 'draw' && event.points && event.points.length >= 2) {
      this.ctx.strokeStyle = event.color;
      this.ctx.lineWidth = event.lineWidth;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.beginPath();
      this.ctx.moveTo(event.points[0].x, event.points[0].y);
      this.ctx.lineTo(event.points[1].x, event.points[1].y);
      this.ctx.stroke();
    } else if (event.type === 'shape' && event.startX !== undefined && event.startY !== undefined && event.endX !== undefined && event.endY !== undefined) {
      this.drawShape(event.tool, event.startX, event.startY, event.endX, event.endY, event.color, event.lineWidth);
    }
  }

  private drawShape(tool: Tool, startX: number, startY: number, endX: number, endY: number, color: string, lineWidth: number) {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = lineWidth;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    switch (tool) {
      case 'rectangle':
        this.ctx.strokeRect(startX, startY, endX - startX, endY - startY);
        break;
      case 'circle':
        const radius = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
        this.ctx.beginPath();
        this.ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        this.ctx.stroke();
        break;
      case 'line':
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
        break;
    }
  }
}
