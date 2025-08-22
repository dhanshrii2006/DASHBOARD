// Mock data for tests

export const mockSolarWindData = {
  data: [
    {
      timestamp: '2023-05-15T10:00:00Z',
      speed: 450,
      density: 5.2,
      temperature: 120000
    },
    {
      timestamp: '2023-05-15T11:00:00Z',
      speed: 470,
      density: 5.5,
      temperature: 125000
    },
    {
      timestamp: '2023-05-15T12:00:00Z',
      speed: 455,
      density: 5.3,
      temperature: 122000
    }
  ],
  metadata: {
    source: 'ASPEX',
    instrument: 'Solar Wind Analyzer',
    units: {
      speed: 'km/s',
      density: 'p/cm³',
      temperature: 'K'
    }
  }
};

export const mockParticleFluxData = {
  data: [
    {
      timestamp: '2023-05-15T10:00:00Z',
      energy_level: 1,
      flux_value: 100
    },
    {
      timestamp: '2023-05-15T10:00:00Z',
      energy_level: 2,
      flux_value: 85
    },
    {
      timestamp: '2023-05-15T10:00:00Z',
      energy_level: 3,
      flux_value: 70
    },
    {
      timestamp: '2023-05-15T11:00:00Z',
      energy_level: 1,
      flux_value: 95
    },
    {
      timestamp: '2023-05-15T11:00:00Z',
      energy_level: 2,
      flux_value: 80
    },
    {
      timestamp: '2023-05-15T11:00:00Z',
      energy_level: 3,
      flux_value: 65
    }
  ],
  metadata: {
    source: 'ASPEX',
    instrument: 'High Energy Particle Spectrometer',
    energy_range: '10 keV - 10 MeV',
    units: {
      flux: 'particles/cm²/s/sr/MeV'
    }
  }
};

export const mockCMEEvents = {
  events: [
    {
      id: 'CME-2023-05-15-001',
      start_time: '2023-05-15T10:00:00Z',
      speed: 800,
      width: 60,
      direction: 'Earth-directed',
      status: 'active',
      trajectory: [
        { time: '2023-05-15T10:00:00Z', distance: 0 },
        { time: '2023-05-15T12:00:00Z', distance: 1.6 },
        { time: '2023-05-15T14:00:00Z', distance: 3.2 }
      ]
    },
    {
      id: 'CME-2023-05-14-001',
      start_time: '2023-05-14T22:30:00Z',
      speed: 650,
      width: 45,
      direction: 'Side-directed',
      status: 'tracking',
      trajectory: [
        { time: '2023-05-14T22:30:00Z', distance: 0 },
        { time: '2023-05-15T00:30:00Z', distance: 1.3 },
        { time: '2023-05-15T02:30:00Z', distance: 2.6 },
        { time: '2023-05-15T04:30:00Z', distance: 3.9 }
      ]
    }
  ],
  metadata: {
    source: 'SUIT',
    detection_algorithm: 'AdityaCMETrack v1.2'
  }
};

export const mockAlerts = {
  alerts: [
    {
      id: '1',
      title: 'High Intensity CME Detected',
      message: 'A high-intensity CME has been detected. Expected Earth impact in 36-48 hours.',
      severity: 'high',
      timestamp: '2023-05-15T10:00:00Z',
      source: 'ASPEX',
      acknowledged: false
    },
    {
      id: '2',
      title: 'Elevated Proton Levels',
      message: 'Proton flux levels above normal thresholds detected.',
      severity: 'medium',
      timestamp: '2023-05-15T09:30:00Z',
      source: 'HEPS',
      acknowledged: false
    },
    {
      id: '3',
      title: 'Minor Solar Flare',
      message: 'A minor C-class solar flare detected in active region AR12345.',
      severity: 'low',
      timestamp: '2023-05-15T08:45:00Z',
      source: 'SUIT',
      acknowledged: true
    }
  ],
  metadata: {
    total_count: 3,
    active_count: 2
  }
};
