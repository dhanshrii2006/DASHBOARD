'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

// Register Chart.js components
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

interface SolarParameter {
  timestamp: string;
  speed: number;
  density: number;
  temperature: number;
  magnetic_field: number;
}

const TimeSeriesChart: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<string>('24h');
  const [activeParameter, setActiveParameter] = useState<string>('speed');
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const fetchSolarData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/solar-data/aspex?timeframe=${timeRange}`);
      
      if (response.data && response.data.data && response.data.data.length > 0) {
        createChart(response.data.data);
      } else {
        setError('No solar data available');
        
        // Create mock data for demonstration
        const mockData = generateMockData();
        createChart(mockData);
      }
    } catch (err) {
      setError('Failed to fetch solar data');
      console.error(err);
      
      // Create mock data for demonstration
      const mockData = generateMockData();
      createChart(mockData);
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = (): SolarParameter[] => {
    const data: SolarParameter[] = [];
    const now = new Date();
    const points = timeRange === '24h' ? 24 : timeRange === '7d' ? 7*24 : 30*24;
    const interval = timeRange === '24h' ? 60 : timeRange === '7d' ? 60*24 : 60*24*3;
    
    for (let i = 0; i < points; i++) {
      const timestamp = new Date(now.getTime() - (points - i) * interval * 60 * 1000);
      
      // Create some realistic-looking mock data with variations
      const baseSpeed = 400 + Math.sin(i / 8) * 100;
      const baseDensity = 5 + Math.sin(i / 10) * 2;
      const baseTemp = 100000 + Math.sin(i / 12) * 30000;
      const baseMagField = 5 + Math.sin(i / 9) * 2;
      
      data.push({
        timestamp: timestamp.toISOString(),
        speed: baseSpeed + Math.random() * 50 - 25,
        density: baseDensity + Math.random() * 1 - 0.5,
        temperature: baseTemp + Math.random() * 10000 - 5000,
        magnetic_field: baseMagField + Math.random() * 0.5 - 0.25
      });
    }
    
    return data;
  };

  const createChart = (data: SolarParameter[]) => {
    if (chartRef.current) {
      // Destroy previous chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      // Format time labels
      const timeLabels = data.map(item => {
        const date = new Date(item.timestamp);
        if (timeRange === '24h') {
          return date.toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false
          });
        } else {
          return date.toLocaleDateString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit'
          });
        }
      });

      // Choose which parameter to display based on activeParameter
      let parameterData: number[];
      let label: string;
      let color: string;
      let yAxisLabel: string;

      switch (activeParameter) {
        case 'speed':
          parameterData = data.map(item => item.speed);
          label = 'Solar Wind Speed';
          color = 'var(--primary-color)';
          yAxisLabel = 'Speed (km/s)';
          break;
        case 'density':
          parameterData = data.map(item => item.density);
          label = 'Proton Density';
          color = 'var(--secondary-color)';
          yAxisLabel = 'Density (p/cm³)';
          break;
        case 'temperature':
          parameterData = data.map(item => item.temperature);
          label = 'Temperature';
          color = 'var(--warning-color)';
          yAxisLabel = 'Temperature (K)';
          break;
        case 'magnetic_field':
          parameterData = data.map(item => item.magnetic_field);
          label = 'Magnetic Field Strength';
          color = 'var(--accent-color)';
          yAxisLabel = 'Strength (nT)';
          break;
        default:
          parameterData = data.map(item => item.speed);
          label = 'Solar Wind Speed';
          color = 'var(--primary-color)';
          yAxisLabel = 'Speed (km/s)';
      }

      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        chartInstance.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels: timeLabels,
            datasets: [
              {
                label: label,
                data: parameterData,
                borderColor: color,
                backgroundColor: color.replace(')', ', 0.1)').replace('rgb', 'rgba'),
                fill: true,
                tension: 0.4,
                pointRadius: 1,
                pointHoverRadius: 5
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
                  minRotation: 45,
                  autoSkip: true,
                  maxTicksLimit: 20
                }
              },
              y: {
                title: {
                  display: true,
                  text: yAxisLabel
                },
                beginAtZero: false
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
    fetchSolarData();
    
    // Clean up on component unmount
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [timeRange, activeParameter]);

  const handleParameterClick = (parameter: string) => {
    setActiveParameter(parameter);
  };

  const handleTimeRangeChange = (range: string) => {
    setTimeRange(range);
  };

  return (
    <div>
      {loading && <p className="chart-loading">Loading solar data...</p>}
      {error && <p className="chart-error">{error}</p>}
      
      <div className="chart-container" style={{ height: '250px', width: '100%' }}>
        <canvas ref={chartRef}></canvas>
      </div>
      
      <div style={{ 
        fontSize: '0.9rem', 
        display: 'flex',
        justifyContent: 'space-between',
        color: 'var(--text-secondary)',
        marginTop: '10px'
      }}>
        <div>
          <strong>Time Range:</strong>
          <select 
            value={timeRange} 
            onChange={(e) => handleTimeRangeChange(e.target.value)}
            style={{ marginLeft: '8px', padding: '2px 5px' }}
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>
        </div>
        <div>
          <strong>Data Source:</strong> Aditya-L1 ASPEX
        </div>
      </div>
      
      <div style={{ 
        marginTop: '15px',
        display: 'flex',
        gap: '10px'
      }}>
        <button 
          onClick={() => handleParameterClick('speed')}
          className={`particle-type-btn ${activeParameter === 'speed' ? 'active' : ''}`}
        >
          Speed
        </button>
        <button 
          onClick={() => handleParameterClick('density')}
          className={`particle-type-btn ${activeParameter === 'density' ? 'active' : ''}`}
        >
          Density
        </button>
        <button 
          onClick={() => handleParameterClick('temperature')}
          className={`particle-type-btn ${activeParameter === 'temperature' ? 'active' : ''}`}
        >
          Temperature
        </button>
        <button 
          onClick={() => handleParameterClick('magnetic_field')}
          className={`particle-type-btn ${activeParameter === 'magnetic_field' ? 'active' : ''}`}
        >
          Magnetic Field
        </button>
      </div>
    </div>
  );
};

export default TimeSeriesChart;

export default TimeSeriesChart;
