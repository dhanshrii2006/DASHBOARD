# Aditya-L1 CME Detection and Alert System

A dashboard for ISRO operators to monitor, detect, and receive alerts about Coronal Mass Ejections (CMEs) using data from the Aditya-L1 mission.

## Overview

This application provides a comprehensive dashboard for visualizing solar data from Aditya-L1's instruments, including SUIT (Solar Ultraviolet Imaging Telescope) and ASPEX (Aditya Solar wind Particle Experiment). It offers real-time monitoring of solar activity, automated CME detection, and an alert system for potential space weather events.

## Features

- **Solar Monitoring Dashboard**: Real-time visualization of SUIT images and ASPEX data
- **CME Detection System**: Automated detection of CMEs using image processing algorithms
- **Alert Management**: Configuration and notification system for solar events
- **Data Repository**: Historical data access and analysis tools

## Dashboard Components

### 1. SolarWindChart

Displays real-time solar wind parameters from the ASPEX instrument on Aditya-L1. The chart shows solar wind speed over time and provides current metrics for speed, density, and temperature.

### 2. ParticleFluxChart

A heatmap visualization of particle flux data across different energy levels. Uses the chartjs-chart-matrix plugin to create a detailed representation of particle activity detected by Aditya-L1.

### 3. CMETracker

Tracks and visualizes CME events, their trajectories, and provides detailed information about each event. The trajectory chart shows the distance of the CME from the Sun over time.

### 4. AlertsPanel

Displays real-time alerts related to solar activity, including high-speed solar wind alerts and CME alerts. Provides a summary of current alert levels.

## Tech Stack

- **Frontend**: Next.js with TypeScript
- **Backend**: Flask (Python)
- **Data Visualization**: Chart.js with extensions for matrix charts
- **Data Fetching**: Axios
- **Styling**: Custom CSS with variables for theming

## Project Structure

```
aditya-cme-tool/
├── app/                      # Next.js app directory
│   ├── dashboard/            # Dashboard page
│   ├── detection/            # CME detection page
│   ├── alerts/               # Alerts management page
│   ├── data/                 # Data repository page
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Entry point
├── components/               # React components
│   ├── Dashboard/            # Dashboard components
│   │   ├── SolarWindChart.tsx # Solar wind visualization
│   │   ├── AlertsPanel.tsx    # Alerts dashboard panel
│   │   └── CMEDetector.tsx    # CME detection status
│   ├── DataVisualization/    # Chart components
│   │   ├── ParticleFluxChart.tsx # Particle flux heatmap
│   │   ├── CMETracker.tsx        # CME trajectory visualization
│   │   └── TimeSeriesChart.tsx   # Generic time series chart
│   ├── Detection/            # Detection components
│   ├── Alerts/               # Alert components
│   ├── ui/                   # Reusable UI components
│   └── Sidebar.tsx           # Navigation sidebar
├── data/                     # Sample data files
│   ├── sample-aspex-data.json
│   ├── sample-suit-data.json
│   └── cme-events.json
├── lib/                      # Utility functions
│   ├── cme-detection.js      # CME detection algorithms
│   ├── solar-data-processor.js # Data processing utilities
│   ├── alert-system.js       # Alert management system
│   └── utils.js              # General utilities
├── public/                   # Static assets
│   ├── solar-icons/          # Icon assets
│   └── sounds/               # Alert sounds
├── backend/                  # Flask backend
│   ├── app.py                # Flask application
│   └── routes/               # API routes
├── package.json              # Project dependencies
└── README.md                 # Project documentation
```

## API Routes

The frontend connects to the following API endpoints:

- `/api/solar-data/aspex` - Solar wind and particle flux data from ASPEX instrument
- `/api/cme-events` - List of CME events and their details
- `/api/alerts` - Current alerts and notifications

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- npm or yarn

### Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

2. Run the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   ```bash
   # On Windows
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

4. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Run the Flask server:
   ```bash
   python app.py
   ```

The backend server will start at [http://localhost:5000](http://localhost:5000).

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Base URL for the backend API (default: local API routes)

## License

This project is licensed under the ISRO License.
   # On Windows
   venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Run the Flask server:
   ```bash
   python app.py
   ```

The backend API will be available at [http://localhost:5000](http://localhost:5000).

## Testing

The application includes a comprehensive test suite for both frontend and backend components.

### Running Frontend Tests

Run the tests using one of the following commands:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate test coverage report
npm run test:coverage
```

On Windows, you can also use the provided batch file:

```bash
# Run tests on Windows
test.bat
```

### Test Coverage

The test suite aims to maintain a minimum coverage of:
- 70% for branches
- 70% for functions
- 70% for lines and statements

### Test Structure

- `tests/components/` - React component tests
- `tests/lib/` - Utility function tests
- `tests/api/` - API route tests
- `tests/mocks/` - Mock data and services

## Development Guidelines

- Follow the TypeScript type definitions for all components
- Use CSS variables defined in globals.css for consistent styling
- Create unit tests for all new functionality
- Document API endpoints in the backend

## Deployment

Instructions for deploying to a production environment will be provided separately.

## License

This project is proprietary and confidential, developed for ISRO's Aditya-L1 mission operations.

## Acknowledgments

- ISRO Aditya-L1 mission team
- SUIT and ASPEX instrument teams
