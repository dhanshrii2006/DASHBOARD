import { 
  formatIST, 
  createISOTimestampIST, 
  getCachedData, 
  setCachedData, 
  fetchWithRetry, 
  throttle, 
  debounce, 
  formatWithUnit, 
  getTimeDifference 
} from '@/lib/utils';

// Mock Redis
jest.mock('ioredis', () => {
  const redisMock = {
    get: jest.fn(),
    set: jest.fn(),
  };
  return jest.fn(() => redisMock);
});

// Mock fetch
global.fetch = jest.fn();

describe('Utils - Date Formatting', () => {
  test('formatIST should format date in IST timezone', () => {
    // Create a date with a fixed timestamp for testing
    const testDate = new Date('2023-05-15T10:00:00Z');
    
    // The expected output might vary based on the locale and timezone settings
    // This is a simplified test
    const result = formatIST(testDate, { dateStyle: 'full', timeStyle: 'long' });
    
    // Ensure it contains specific markers for IST
    expect(result).toContain('2023');
    expect(result).toContain('15');
    expect(result).toContain('May');
  });
  
  test('createISOTimestampIST should return ISO 8601 format with IST offset', () => {
    // Mock a specific date for testing
    const testDate = new Date('2023-05-15T10:00:00Z');
    
    const result = createISOTimestampIST(testDate);
    
    // Check if result follows ISO 8601 format with IST offset
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+05:30$/);
    expect(result).toContain('+05:30'); // IST offset
  });
});

describe('Utils - Cache Operations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('getCachedData should return parsed data if present in cache', async () => {
    const mockData = { test: 'data' };
    const redisMock = require('ioredis')();
    redisMock.get.mockResolvedValue(JSON.stringify(mockData));
    
    const result = await getCachedData('test-key');
    
    expect(redisMock.get).toHaveBeenCalledWith('test-key');
    expect(result).toEqual(mockData);
  });
  
  test('getCachedData should return null if not in cache', async () => {
    const redisMock = require('ioredis')();
    redisMock.get.mockResolvedValue(null);
    
    const result = await getCachedData('test-key');
    
    expect(redisMock.get).toHaveBeenCalledWith('test-key');
    expect(result).toBeNull();
  });
  
  test('setCachedData should store data in cache with TTL', async () => {
    const mockData = { test: 'data' };
    const redisMock = require('ioredis')();
    redisMock.set.mockResolvedValue('OK');
    
    const result = await setCachedData('test-key', mockData, 60);
    
    expect(redisMock.set).toHaveBeenCalledWith('test-key', JSON.stringify(mockData), 'EX', 60);
    expect(result).toBe(true);
  });
});

describe('Utils - Fetch Operations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('fetchWithRetry should return successful response', async () => {
    const mockResponse = { json: jest.fn().mockResolvedValue({ data: 'test' }) };
    global.fetch.mockResolvedValue(mockResponse);
    
    const result = await fetchWithRetry('https://test.api/data');
    
    expect(global.fetch).toHaveBeenCalledWith('https://test.api/data', {});
    expect(result).toEqual(mockResponse);
  });
  
  test('fetchWithRetry should retry on failure', async () => {
    global.fetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ json: jest.fn().mockResolvedValue({ data: 'test' }) });
    
    // Mock setTimeout to execute immediately for testing
    jest.spyOn(global, 'setTimeout').mockImplementation(callback => callback());
    
    await fetchWithRetry('https://test.api/data', {}, 3, 0);
    
    // Should have called fetch 3 times (1 initial + 2 retries)
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });
  
  test('fetchWithRetry should throw error after max retries', async () => {
    const mockError = new Error('Network error');
    global.fetch.mockRejectedValue(mockError);
    
    // Mock setTimeout to execute immediately for testing
    jest.spyOn(global, 'setTimeout').mockImplementation(callback => callback());
    
    await expect(fetchWithRetry('https://test.api/data', {}, 3, 0))
      .rejects.toEqual(mockError);
    
    expect(global.fetch).toHaveBeenCalledTimes(4); // 1 initial + 3 retries
  });
});

describe('Utils - Function Helpers', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  
  afterEach(() => {
    jest.useRealTimers();
  });
  
  test('throttle should limit function calls', () => {
    const mockFn = jest.fn();
    const throttledFn = throttle(mockFn, 1000);
    
    throttledFn(); // Should call immediately
    throttledFn(); // Should be throttled
    throttledFn(); // Should be throttled
    
    expect(mockFn).toHaveBeenCalledTimes(1);
    
    // Fast forward time
    jest.advanceTimersByTime(1000);
    
    throttledFn(); // Should call again after time limit
    
    expect(mockFn).toHaveBeenCalledTimes(2);
  });
  
  test('debounce should delay function execution', () => {
    const mockFn = jest.fn();
    const debouncedFn = debounce(mockFn, 1000);
    
    debouncedFn();
    expect(mockFn).not.toHaveBeenCalled();
    
    // Fast forward time partially
    jest.advanceTimersByTime(500);
    debouncedFn(); // Reset the timer
    expect(mockFn).not.toHaveBeenCalled();
    
    // Fast forward time fully
    jest.advanceTimersByTime(1000);
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
});

describe('Utils - Data Formatting', () => {
  test('formatWithUnit should format numbers with units', () => {
    expect(formatWithUnit(10, 'km/s')).toBe('10.0 km/s');
    expect(formatWithUnit(10.5, 'K', 0)).toBe('10 K');
    expect(formatWithUnit(10.567, 'cm', 2)).toBe('10.57 cm');
  });
  
  test('getTimeDifference should calculate time differences correctly', () => {
    const startDate = new Date('2023-05-15T10:00:00Z');
    const endDate = new Date('2023-05-16T10:00:00Z');
    
    const result = getTimeDifference(startDate, endDate);
    
    expect(result.days).toBe(1);
    expect(result.hours).toBe(24);
    expect(result.minutes).toBe(24 * 60);
    expect(result.seconds).toBe(24 * 60 * 60);
    expect(result.milliseconds).toBe(24 * 60 * 60 * 1000);
  });
});
