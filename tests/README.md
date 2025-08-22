# Aditya-L1 CME Tool Test Suite

This directory contains tests for the Aditya-L1 CME Tool dashboard application. The tests are organized by component type and functionality.

## Test Structure

- `components/` - React component tests
  - `Dashboard/` - Tests for dashboard components
  - `DataVisualization/` - Tests for data visualization components
- `lib/` - Utility function tests
- `api/` - API route tests

## Running Tests

### Frontend Tests

To run all frontend tests:

```bash
npm test
```

To run tests with coverage report:

```bash
npm run test:coverage
```

To run tests in watch mode:

```bash
npm run test:watch
```

To run a specific test file:

```bash
npm test -- tests/components/Dashboard/SolarWindChart.test.tsx
```

### Backend Tests

Backend tests require a separate Python environment. To run backend tests:

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install test dependencies:
   ```bash
   pip install -r test-requirements.txt
   ```

3. Run the tests:
   ```bash
   pytest tests/
   ```

## Test Coverage Requirements

The project aims to maintain:
- Minimum 70% code coverage for frontend components
- Minimum 80% code coverage for backend APIs

## Test Environment

Tests use the following libraries:
- Jest - Test runner
- React Testing Library - Component testing
- Mock Service Worker - API mocking

## Writing Tests

When writing new tests:

1. Create test files with `.test.tsx` or `.test.js` extensions
2. Follow the existing test patterns
3. Test all primary component states (loading, success, error)
4. Mock external dependencies

## Continuous Integration

Tests run automatically on:
- Pull requests to main branch
- Merges to main branch

All tests must pass before merging PRs.
