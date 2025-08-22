@echo off
SETLOCAL

REM Script to run all tests for the Aditya-L1 CME Tool on Windows

echo =========================================
echo   Aditya-L1 CME Tool Test Suite Runner
echo =========================================

REM Run frontend tests
echo.
echo Running Frontend Tests...
call npm test

REM Check if frontend tests passed
if %ERRORLEVEL% NEQ 0 (
  echo Frontend tests failed!
  exit /b 1
)
echo Frontend tests passed!

REM Run frontend tests with coverage
echo.
echo Generating Coverage Report...
call npm run test:coverage

REM Check if coverage report generation was successful
if %ERRORLEVEL% NEQ 0 (
  echo Failed to generate coverage report!
  exit /b 1
)
echo Coverage report generated successfully!

REM Run backend tests if backend directory exists
if exist backend (
  echo.
  echo Running Backend Tests...
  
  REM Navigate to backend directory
  cd backend
  
  REM Check if Python is installed
  where python >nul 2>nul
  if %ERRORLEVEL% NEQ 0 (
    echo Python is not installed or not in PATH. Backend tests cannot be run.
    exit /b 1
  )
  
  REM Install test dependencies
  echo Installing backend test dependencies...
  pip install -r test-requirements.txt
  
  REM Run pytest
  python -m pytest tests/ --cov=app
  
  REM Check if backend tests passed
  if %ERRORLEVEL% NEQ 0 (
    echo Backend tests failed!
    exit /b 1
  )
  echo Backend tests passed!
  
  REM Navigate back to root directory
  cd ..
)

echo.
echo =========================================
echo   All tests completed successfully!
echo =========================================

exit /b 0
