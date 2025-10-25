import './style.css';
import { DrawingCanvas } from './canvas';
import { io, Socket } from 'socket.io-client';
import type { Tool, CanvasEvent } from './types';

class App {
  private canvas: DrawingCanvas;
  private socket: Socket;

  constructor() {
    const canvasElement = document.getElementById('canvas') as HTMLCanvasElement;
    this.canvas = new DrawingCanvas(canvasElement);

    // Connect to WebSocket server
    this.socket = io('http://localhost:3001');

    this.setupSocketListeners();
    this.setupEventListeners();
    this.setupToolbar();
  }

  private setupSocketListeners() {
    this.socket.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
    });

    this.socket.on('connect_error', (error: Error) => {
      console.error('❌ Connection error:', error);
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Disconnected from server');
    });

    this.socket.on('userCount', (count: number) => {
      console.log('👥 User count:', count);
      const userCountElement = document.getElementById('userCount');
      if (userCountElement) {
        userCountElement.textContent = count.toString();
      }
    });

    this.socket.on('draw', (event: CanvasEvent) => {
      console.log('📨 Received draw event:', event);
      if (event.type === 'clear') {
        this.canvas.clear();
      } else {
        this.canvas.drawRemote(event);
      }
    });

    this.socket.on('clear', () => {
      console.log('🗑️ Received clear event');
      this.canvas.clear();
    });
  }

  private setupEventListeners() {
    const canvasElement = document.getElementById('canvas') as HTMLCanvasElement;

    let isDrawing = false;

    canvasElement.addEventListener('mousedown', (e) => {
      const rect = canvasElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      isDrawing = true;
      this.canvas.startDrawing(x, y);
    });

    canvasElement.addEventListener('mousemove', (e) => {
      if (!isDrawing) return;
      const rect = canvasElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const event = this.canvas.draw(x, y);
      if (event) {
        console.log('📤 Sending draw event:', event);
        this.socket.emit('draw', event);
      }
    });

    canvasElement.addEventListener('mouseup', (e) => {
      if (!isDrawing) return;
      const rect = canvasElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const event = this.canvas.stopDrawing(x, y);
      if (event) {
        console.log('📤 Sending shape event:', event);
        this.socket.emit('draw', event);
      }
      isDrawing = false;
    });

    canvasElement.addEventListener('mouseleave', () => {
      if (isDrawing) {
        this.canvas.stopDrawing(0, 0);
        isDrawing = false;
      }
    });

    // Touch events for mobile
    canvasElement.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const rect = canvasElement.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      isDrawing = true;
      this.canvas.startDrawing(x, y);
    });

    canvasElement.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!isDrawing) return;
      const rect = canvasElement.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      const event = this.canvas.draw(x, y);
      if (event) {
        this.socket.emit('draw', event);
      }
    });

    canvasElement.addEventListener('touchend', (e) => {
      e.preventDefault();
      if (!isDrawing) return;
      const rect = canvasElement.getBoundingClientRect();
      const touch = e.changedTouches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      const event = this.canvas.stopDrawing(x, y);
      if (event) {
        this.socket.emit('draw', event);
      }
      isDrawing = false;
    });
  }

  private setupToolbar() {
    // Tool buttons
    const tools = ['pencil', 'rectangle', 'circle', 'line'] as Tool[];
    tools.forEach(tool => {
      const button = document.getElementById(tool);
      button?.addEventListener('click', () => {
        this.setActiveTool(tool);
        this.canvas.setTool(tool);
      });
    });

    // Color picker
    const colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
    colorPicker?.addEventListener('input', (e) => {
      const color = (e.target as HTMLInputElement).value;
      this.canvas.setColor(color);
    });

    // Line width
    const lineWidth = document.getElementById('lineWidth') as HTMLInputElement;
    lineWidth?.addEventListener('input', (e) => {
      const width = parseInt((e.target as HTMLInputElement).value);
      this.canvas.setLineWidth(width);
    });

    // Clear button
    const clearButton = document.getElementById('clear');
    clearButton?.addEventListener('click', () => {
      this.canvas.clear();
      this.socket.emit('clear');
    });
  }

  private setActiveTool(tool: Tool) {
    const tools = document.querySelectorAll('.tool');
    tools.forEach(t => t.classList.remove('active'));
    const button = document.getElementById(tool);
    button?.classList.add('active');
  }
}

new App();
