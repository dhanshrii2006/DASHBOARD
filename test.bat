@echo off
echo Running Aditya-L1 CME Tool tests...
npx jest --config=jest.config.js --forceExit

if %ERRORLEVEL% == 0 (
  echo All tests passed successfully!
) else (
  echo Tests failed with error code %ERRORLEVEL%
  exit /b %ERRORLEVEL%
)
