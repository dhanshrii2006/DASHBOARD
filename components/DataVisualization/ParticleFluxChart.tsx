'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Chart, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import 'chartjs-chart-matrix';

// Register the required Chart.js components
Chart.register(CategoryScale, LinearScale, Tooltip, Legend);

interface ParticleFluxData {
  timestamp: string;
  energy_level: number;
  flux_value: number;
}

const ParticleFluxChart: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const [energyRange, setEnergyRange] = useState<string>('10 keV - 10 MeV');
  const [lastUpdate, setLastUpdate] = useState<string>(
    new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  );

  const fetchParticleFluxData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/solar-data/aspex?type=particle_flux&timeframe=24h');
      
      if (response.data && response.data.data && response.data.data.length > 0) {
        // Set last update time
        setLastUpdate(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
        
        // Set energy range from data if available
        if (response.data.metadata && response.data.metadata.energy_range) {
          setEnergyRange(response.data.metadata.energy_range);
        }
        
        // Create the heatmap with all data points
        createHeatmap(response.data.data);
      } else {
        setError('No particle flux data available');
      }
      
    } catch (err) {
      setError('Failed to fetch particle flux data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createHeatmap = (data: ParticleFluxData[]) => {
    if (chartRef.current) {
      // Destroy previous chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      // Process data for heatmap visualization
      // Group data by timestamp and energy level
      const timeLabels: string[] = [];
      const energyLevels: number[] = [];
      const processedData: { x: number; y: number; v: number }[] = [];
      
      // Extract unique time labels and energy levels
      data.forEach(item => {
        if (!timeLabels.includes(item.timestamp)) {
          timeLabels.push(item.timestamp);
        }
        if (!energyLevels.includes(item.energy_level)) {
          energyLevels.push(item.energy_level);
        }
      });
      
      // Sort energy levels in ascending order
      energyLevels.sort((a, b) => a - b);
      
      // Sort time labels chronologically
      timeLabels.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
      
      // Format time labels for display
      const formattedTimeLabels = timeLabels.map(timestamp => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-IN', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false
        });
      });
      
      // Create data points for the matrix chart
      data.forEach(item => {
        const xIndex = timeLabels.indexOf(item.timestamp);
        const yIndex = energyLevels.indexOf(item.energy_level);
        
        if (xIndex !== -1 && yIndex !== -1) {
          processedData.push({
            x: xIndex,
            y: yIndex,
            v: item.flux_value
          });
        }
      });
      
      // Create color scale for flux values
      const minFlux = Math.min(...processedData.map(item => item.v));
      const maxFlux = Math.max(...processedData.map(item => item.v));
      
      // Create new chart
      const ctx = chartRef.current.getContext('2d');
      if (ctx) {
        chartInstance.current = new Chart(ctx, {
          type: 'matrix',
          data: {
            datasets: [{
              label: 'Particle Flux (particles/cm²/s/sr/MeV)',
              data: processedData,
              backgroundColor(context) {
                const value = context.dataset.data[context.dataIndex].v;
                const alpha = (value - minFlux) / (maxFlux - minFlux);
                return `rgba(255, 159, 64, ${alpha})`;
              },
              borderColor: 'rgba(0, 0, 0, 0.1)',
              borderWidth: 1,
              width: ({ chart }) => (chart.chartArea || {}).width / timeLabels.length - 1,
              height: ({ chart }) => (chart.chartArea || {}).height / energyLevels.length - 1
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: {
                type: 'category',
                labels: formattedTimeLabels,
                offset: true,
                ticks: {
                  maxRotation: 45,
                  minRotation: 45
                },
                title: {
                  display: true,
                  text: 'Time (IST)'
                }
              },
              y: {
                type: 'category',
                labels: energyLevels.map(e => e.toString() + ' MeV'),
                offset: true,
                reverse: false,
                title: {
                  display: true,
                  text: 'Energy Level (MeV)'
                }
              }
            },
            plugins: {
              tooltip: {
                callbacks: {
                  title() {
                    return '';
                  },
                  label(context) {
                    const v = context.dataset.data[context.dataIndex].v;
                    const x = context.dataset.data[context.dataIndex].x;
                    const y = context.dataset.data[context.dataIndex].y;
                    return [
                      `Time: ${formattedTimeLabels[x]}`,
                      `Energy: ${energyLevels[y]} MeV`,
                      `Flux: ${v.toExponential(2)} particles/cm²/s/sr/MeV`
                    ];
                  }
                }
              },
              legend: {
                display: false
              }
            }
          }
        });
      }
    }
  };

  useEffect(() => {
    fetchParticleFluxData();
    
    // Set up auto-refresh every 5 minutes
    const intervalId = setInterval(fetchParticleFluxData, 5 * 60 * 1000);
    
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
      {loading && <p className="chart-loading">Loading particle flux data...</p>}
      {error && <p className="chart-error">{error}</p>}
      
      <div className="chart-container" style={{ height: '350px', width: '100%' }}>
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
          <strong>Energy Range:</strong> {energyRange}
        </div>
        <div>
          <strong>Data Source:</strong> Aditya-L1 ASPEX
        </div>
        <div>
          <strong>Last Update:</strong> {lastUpdate}
        </div>
        <div>
          <strong>Time Resolution:</strong> 5 minutes
        </div>
      </div>
      
      <div style={{ 
        marginTop: '15px',
        display: 'flex',
        gap: '10px'
      }}>
        <div style={{ 
          padding: '5px 10px',
          border: '1px solid var(--primary-color)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.8rem',
          backgroundColor: 'rgba(26, 115, 232, 0.1)',
          cursor: 'pointer'
        }}>
          Proton Flux
        </div>
        <div style={{ 
          padding: '5px 10px',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.8rem',
          cursor: 'pointer'
        }}>
          Electron Flux
        </div>
        <div style={{ 
          padding: '5px 10px',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.8rem',
          cursor: 'pointer'
        }}>
          Alpha Particles
        </div>
      </div>
    </div>
  );
};

export default ParticleFluxChart;
