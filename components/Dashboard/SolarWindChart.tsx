'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Chart, LineElement, PointElement, LineController, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import axios from 'axios';

// Register the required Chart.js components
Chart.register(LineElement, PointElement, LineController, CategoryScale, LinearScale, Tooltip, Legend);

interface SolarWindData {
  timestamp: string;
  speed: number;
  density: number;
  temperature: number;
}

const SolarWindChart: React.FC = () => {
  const [currentData, setCurrentData] = useState<SolarWindData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const fetchSolarWindData = async () => {
    try {
      setLoading(true);
      // Using the API route that will use our Kafka consumer and Redis cache
      const response = await axios.get('/api/solar-data/aspex?timeframe=24h');
      
      if (response.data && response.data.data && response.data.data.length > 0) {
        // Set current data (most recent measurement)
        const latestData = response.data.data[response.data.data.length - 1];
        setCurrentData({
          timestamp: latestData.timestamp,
          speed: latestData.speed,
          density: latestData.density,
          temperature: latestData.temperature
        });
        
        // Create the chart with all data points
        createChart(response.data.data);
      } else {
        setError('No solar wind data available');
      }
      
    } catch (err) {
      setError('Failed to fetch solar wind data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createChart = (data: SolarWindData[]) => {
    if (chartRef.current) {
      // Destroy previous chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      // Extract timestamps and values
      const timestamps = data.map(item => {
        const date = new Date(item.timestamp);
        return date.toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false
        });
      });
      
      const speeds = data.map(item => item.speed);
      
      // Create new chart
      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        chartInstance.current = new Chart(ctx, {
          type: 'line',
          data: {
            labels: timestamps,
            datasets: [
              {
                label: 'Solar Wind Speed (km/s)',
                data: speeds,
                borderColor: 'var(--primary-color)',
                backgroundColor: 'rgba(26, 115, 232, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 2,
                pointHoverRadius: 5,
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
                  text: 'Time (IST)'
                },
                ticks: {
                  maxRotation: 45,
                  minRotation: 45
                }
              },
              y: {
                title: {
                  display: true,
                  text: 'Speed (km/s)'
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
    fetchSolarWindData();
    
    // Set up auto-refresh every 5 minutes
    const intervalId = setInterval(fetchSolarWindData, 5 * 60 * 1000);
    
    // Clean up on component unmount
    return () => {
      clearInterval(intervalId);
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, []);

  return (
    <div>
      {loading && <p className="chart-loading">Loading solar wind data...</p>}
      {error && <p className="chart-error">{error}</p>}
      
      {currentData && (
        <div className="solar-wind-metrics">
          <div className="metric-item">
            <strong>Current Speed:</strong>
            <div className="metric-value">{currentData.speed} km/s</div>
          </div>
          <div className="metric-item">
            <strong>Density:</strong>
            <div className="metric-value">{currentData.density} p/cm³</div>
          </div>
          <div className="metric-item">
            <strong>Temperature:</strong>
            <div className="metric-value">{currentData.temperature.toLocaleString()} K</div>
          </div>
        </div>
      )}
      
      <div className="chart-container" style={{ height: '300px', width: '100%' }}>
        <canvas ref={chartRef}></canvas>
      </div>
      
      <div style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        <p>Data Source: Aditya-L1 ASPEX Instrument</p>
        <p>Last Update: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      </div>
    </div>
  );
};

export default SolarWindChart;
