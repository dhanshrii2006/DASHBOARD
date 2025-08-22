#!/bin/bash

# Script to run all tests for the Aditya-L1 CME Tool

# Set color variables for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}  Aditya-L1 CME Tool Test Suite Runner   ${NC}"
echo -e "${BLUE}=========================================${NC}"

# Run frontend tests
echo -e "\n${BLUE}Running Frontend Tests...${NC}"
npm test

# Check if frontend tests passed
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ Frontend tests passed!${NC}"
else
  echo -e "${RED}✗ Frontend tests failed!${NC}"
  exit 1
fi

# Run frontend tests with coverage
echo -e "\n${BLUE}Generating Coverage Report...${NC}"
npm run test:coverage

# Check if coverage report generation was successful
if [ $? -eq 0 ]; then
  echo -e "${GREEN}✓ Coverage report generated successfully!${NC}"
else
  echo -e "${RED}✗ Failed to generate coverage report!${NC}"
  exit 1
fi

# Run backend tests if backend directory exists
if [ -d "backend" ]; then
  echo -e "\n${BLUE}Running Backend Tests...${NC}"
  
  # Navigate to backend directory
  cd backend
  
  # Check if Python and pip are installed
  if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ Python3 is not installed. Backend tests cannot be run.${NC}"
    exit 1
  fi
  
  # Install test dependencies
  echo -e "${BLUE}Installing backend test dependencies...${NC}"
  pip install -r test-requirements.txt
  
  # Run pytest
  python -m pytest tests/ --cov=app
  
  # Check if backend tests passed
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Backend tests passed!${NC}"
  else
    echo -e "${RED}✗ Backend tests failed!${NC}"
    exit 1
  fi
  
  # Navigate back to root directory
  cd ..
fi

echo -e "\n${GREEN}=========================================${NC}"
echo -e "${GREEN}  All tests completed successfully!      ${NC}"
echo -e "${GREEN}=========================================${NC}"

exit 0
