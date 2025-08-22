// Jest setup file
import '@testing-library/jest-dom';

// Mock global fetch
global.fetch = jest.fn();

// Mock HTMLCanvasElement
class MockContext {
  createLinearGradient = jest.fn(() => ({ addColorStop: jest.fn() }));
  createRadialGradient = jest.fn();
  fillRect = jest.fn();
  clearRect = jest.fn();
  beginPath = jest.fn();
  moveTo = jest.fn();
  lineTo = jest.fn();
  bezierCurveTo = jest.fn();
  quadraticCurveTo = jest.fn();
  arc = jest.fn();
  arcTo = jest.fn();
  ellipse = jest.fn();
  rect = jest.fn();
  fill = jest.fn();
  stroke = jest.fn();
  measureText = jest.fn(() => ({ width: 0 }));
  fillText = jest.fn();
  strokeText = jest.fn();
  setLineDash = jest.fn();
  drawImage = jest.fn();
  getImageData = jest.fn(() => ({ data: new Uint8ClampedArray(4) }));
  putImageData = jest.fn();
  save = jest.fn();
  restore = jest.fn();
  translate = jest.fn();
  rotate = jest.fn();
  scale = jest.fn();
  transform = jest.fn();
  setTransform = jest.fn();
  clip = jest.fn();
  isPointInPath = jest.fn();
  isPointInStroke = jest.fn();
  createPattern = jest.fn(() => ({}));
  createImageData = jest.fn(() => ({ data: new Uint8ClampedArray(4) }));
}

// Mock canvas in the global environment
if (typeof window !== 'undefined') {
  window.HTMLCanvasElement.prototype.getContext = jest.fn(function(contextType) {
    if (contextType === '2d') {
      return new MockContext();
    }
    return null;
  });
  
  window.HTMLCanvasElement.prototype.toDataURL = jest.fn(() => 'data:image/png;base64,mock');
  window.HTMLCanvasElement.prototype.toBlob = jest.fn(cb => cb(new Blob(['mock'])));
}

// Mock Chart.js to avoid canvas rendering issues in tests
jest.mock('chart.js', () => ({
  Chart: class Chart {
    constructor() {
      this.data = {};
      this.options = {};
      this.update = jest.fn();
      this.destroy = jest.fn();
      this.render = jest.fn();
    }
    static register = jest.fn();
  },
  LineElement: jest.fn(),
  PointElement: jest.fn(),
  LineController: jest.fn(),
  CategoryScale: jest.fn(),
  LinearScale: jest.fn(),
  Tooltip: jest.fn(),
  Legend: jest.fn(),
}));

// Mock chartjs-chart-matrix
jest.mock('chartjs-chart-matrix', () => ({
  MatrixController: jest.fn(),
  MatrixElement: jest.fn(),
}));

// Mock redis
jest.mock('ioredis', () => {
  const redisMock = {
    get: jest.fn(),
    set: jest.fn(),
    connect: jest.fn(),
    disconnect: jest.fn(),
    on: jest.fn(),
  };
  return jest.fn(() => redisMock);
});

// Mock kafkajs
jest.mock('kafkajs', () => {
  const kafkaMock = {
    producer: jest.fn(() => ({
      connect: jest.fn(),
      send: jest.fn(),
      disconnect: jest.fn(),
    })),
    consumer: jest.fn(() => ({
      connect: jest.fn(),
      subscribe: jest.fn(),
      run: jest.fn(),
      disconnect: jest.fn(),
    })),
  };
  return { Kafka: jest.fn(() => kafkaMock) };
});

// Mock pg (PostgreSQL)
jest.mock('pg', () => {
  const poolMock = {
    connect: jest.fn(() => Promise.resolve({
      query: jest.fn(),
      release: jest.fn(),
    })),
    query: jest.fn(),
    end: jest.fn(),
  };
  return { Pool: jest.fn(() => poolMock) };
});

// Reset mocks after each test
afterEach(() => {
  jest.clearAllMocks();
});
