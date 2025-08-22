'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

// Register Chart.js components
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

interface CMEEvent {
  id: string;
  start_time: string;
  speed: number;
  width: number;
  direction: string;
  status: 'active' | 'tracking' | 'completed';
  trajectory?: {
    time: string;
    distance: number;
  }[];
}

const CMETracker: React.FC = () => {
  const [cmeEvents, setCmeEvents] = useState<CMEEvent[]>([]);
  const [selectedCME, setSelectedCME] = useState<CMEEvent | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const fetchCMEData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/cme-events');
      
      if (response.data && response.data.events) {
        setCmeEvents(response.data.events);
        if (response.data.events.length > 0) {
          setSelectedCME(response.data.events[0]);
        }
      } else {
        setError('No CME data available');
        // Use mock data if API fails
        const mockData = generateMockCMEData();
        setCmeEvents(mockData);
        setSelectedCME(mockData[0]);
      }
    } catch (err) {
      setError('Failed to fetch CME data');
      console.error(err);
      // Use mock data if API fails
      const mockData = generateMockCMEData();
      setCmeEvents(mockData);
      setSelectedCME(mockData[0]);
    } finally {
      setLoading(false);
    }
  };

  const generateMockCMEData = (): CMEEvent[] => {
    const now = new Date();
    
    // Create mock trajectory data for CME-001
    const trajectory1: { time: string; distance: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const time = new Date(now.getTime() - (24 - i) * 60 * 60 * 1000);
      trajectory1.push({
        time: time.toISOString(),
        distance: 25 + i * 10 // Distance from Sun in solar radii
      });
    }
    
    // Create mock trajectory data for CME-003
    const trajectory2: { time: string; distance: number }[] = [];
    for (let i = 0; i < 24; i++) {
      const time = new Date(now.getTime() - (48 - i) * 60 * 60 * 1000);
      trajectory2.push({
        time: time.toISOString(),
        distance: 20 + i * 5 // Distance from Sun in solar radii
      });
    }
    
    return [
      {
        id: 'CME-20250821-001',
        start_time: new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        speed: 1250,
        width: 85,
        direction: 'Earth-directed',
        status: 'active',
        trajectory: trajectory1
      },
      {
        id: 'CME-20250818-003',
        start_time: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        speed: 850,
        width: 60,
        direction: '30° west of Earth',
        status: 'tracking',
        trajectory: trajectory2
      },
      {
        id: 'CME-20250815-002',
        start_time: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        speed: 750,
        width: 45,
        direction: '45° east of Earth',
        status: 'completed'
      }
    ];
  };

  const createTrajectoryChart = (cme: CMEEvent) => {
    if (chartRef.current && cme.trajectory) {
      // Destroy previous chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        // Format time labels
        const timeLabels = cme.trajectory.map(point => {
          const date = new Date(point.time);
          return date.toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
        });

        // Extract distance values
        const distanceData = cme.trajectory.map(point => point.distance);

        chartInstance.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: 'Distance from Sun (solar radii)',
                data: distanceData,
                borderColor: 'var(--warning-color)',
                backgroundColor: 'rgba(251, 188, 5, 0.2)',
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Time'
                },
                ticks: {
                  maxRotation: 45,
                  minRotation: 45
                }
              },
              y: {
                title: {
                  display: true,
                  text: 'Distance (solar radii)'
                },
                min: 0
              }
            },
            plugins: {
              tooltip: {
                mode: 'index',
                intersect: false
              },
              legend: {
                position: 'top'
              }
            }
          }
        });
      }
    }
  };

  useEffect(() => {
    fetchCMEData();
    
    // Clean up on component unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (selectedCME && selectedCME.trajectory) {
      createTrajectoryChart(selectedCME);
    }
  }, [selectedCME]);

  const getStatusClassName = (status: string) => {
    switch (status) {
      case 'active':
        return 'warning';
      case 'tracking':
        return 'secondary';
      case 'completed':
        return 'accent';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      {loading && <p className="chart-loading">Loading CME data...</p>}
      {error && <p className="chart-error">{error}</p>}
      
      <div style={{ 
        display: 'flex',
        gap: '20px',
        marginBottom: '20px'
      }}>
        <div style={{ 
          flex: 3,
          height: '300px'
        }}>
          {selectedCME && selectedCME.trajectory ? (
            <div className="chart-container" style={{ height: '100%', width: '100%' }}>
              <canvas ref={chartRef}></canvas>
            </div>
          ) : (
            <div style={{ 
              height: '100%', 
              backgroundColor: 'rgba(0, 0, 0, 0.05)', 
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <p>No trajectory data available for this CME</p>
            </div>
          )}
        </div>
        
        <div style={{ 
          flex: 1,
          padding: '10px',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)'
        }}>
          <h3 style={{ marginBottom: '10px', fontSize: '1rem' }}>Active CMEs</h3>
          
          {cmeEvents
            .filter(cme => cme.status === 'active' || cme.status === 'tracking')
            .map(cme => (
              <div 
                key={cme.id}
                onClick={() => setSelectedCME(cme)}
                style={{ 
                  padding: '10px',
                  border: `1px solid var(--${cme.status === 'active' ? 'warning' : 'border'}-color)`,
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: cme.status === 'active' ? 'rgba(251, 188, 5, 0.1)' : 'rgba(0, 0, 0, 0.02)',
                  marginBottom: '10px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{cme.id}</div>
                <div style={{ fontSize: '0.9rem' }}>
                  <div><strong>Start:</strong> {formatDate(cme.start_time)}</div>
                  <div><strong>Speed:</strong> {cme.speed} km/s</div>
                  <div><strong>Direction:</strong> {cme.direction}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
      
      <table className="cme-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Start Time (IST)</th>
            <th>Width (°)</th>
            <th>Speed (km/s)</th>
            <th>Direction</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {cmeEvents.map(cme => (
            <tr 
              key={cme.id} 
              onClick={() => setSelectedCME(cme)}
              style={{ cursor: 'pointer' }}
            >
              <td>{cme.id}</td>
              <td>{formatDate(cme.start_time)}</td>
              <td>{cme.width}</td>
              <td>{cme.speed}</td>
              <td>{cme.direction}</td>
              <td>
                <span style={{ 
                  backgroundColor: `var(--${getStatusClassName(cme.status)}-color)`, 
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem'
                }}>
                  {cme.status.charAt(0).toUpperCase() + cme.status.slice(1)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {selectedCME && (
        <div style={{ marginTop: '20px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>Selected CME Details</h3>
          <div className="cme-detail-card">
            <h4 style={{ marginBottom: '10px' }}>{selectedCME.id}</h4>
            <p><strong>Start Time:</strong> {formatDate(selectedCME.start_time)}</p>
            <p><strong>Speed:</strong> {selectedCME.speed} km/s</p>
            <p><strong>Angular Width:</strong> {selectedCME.width}°</p>
            <p><strong>Direction:</strong> {selectedCME.direction}</p>
            
            {selectedCME.status === 'active' && (
              <div className="impact-prediction">
                Estimated Earth Impact: {new Date(new Date(selectedCME.start_time).getTime() + 48 * 60 * 60 * 1000).toLocaleString('en-IN', { 
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CMETracker;

export default CMETracker;
