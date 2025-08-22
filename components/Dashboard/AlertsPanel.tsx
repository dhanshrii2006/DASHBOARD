'use client';

import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Alert {
  id: string;
  title: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  timestamp: string;
  source: string;
  acknowledged: boolean;
}

const AlertsPanel: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [alertCounts, setAlertCounts] = useState({ high: 0, medium: 0, low: 0 });

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/alerts');
      
      if (response.data && response.data.alerts) {
        setAlerts(response.data.alerts);
        
        // Count alerts by severity
        const counts = { high: 0, medium: 0, low: 0 };
        response.data.alerts.forEach((alert: Alert) => {
          counts[alert.severity]++;
        });
        setAlertCounts(counts);
      } else {
        setError('No alert data available');
      }
    } catch (err) {
      setError('Failed to fetch alerts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await axios.post(`/api/alerts/${alertId}/acknowledge`);
      
      // Update local state
      setAlerts(alerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true } 
          : alert
      ));
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  };

  useEffect(() => {
    fetchAlerts();
    
    // Set up auto-refresh every 5 minutes
    const intervalId = setInterval(fetchAlerts, 5 * 60 * 1000);
    
    // Clean up on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // If we don't have real data, show mock alerts
  const mockAlerts: Alert[] = [
    {
      id: 'alert-001',
      title: 'High-Speed Solar Wind Alert',
      message: 'Solar wind speed exceeding 650 km/s detected',
      severity: 'medium',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
      source: 'ASPEX',
      acknowledged: false
    },
    {
      id: 'alert-002',
      title: 'CME Alert',
      message: 'Earth-directed CME detected from active region AR13456',
      severity: 'high',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      source: 'SUIT',
      acknowledged: false
    }
  ];

  const displayAlerts = alerts.length > 0 ? alerts : mockAlerts;
  const displayCounts = alerts.length > 0 ? alertCounts : { high: 1, medium: 1, low: 0 };

  return (
    <div>
      {loading && <p className="panel-loading">Loading alerts...</p>}
      {error && <p className="panel-error">{error}</p>}
      
      {displayAlerts.map(alert => (
        <div key={alert.id} className={`alert-item alert-${alert.severity}`}>
          <div className="alert-header">
            <div style={{ fontWeight: 'bold' }}>{alert.title}</div>
            <div className={`alert-severity severity-${alert.severity}`}>
              {alert.severity}
            </div>
          </div>
          <p className="alert-body">{alert.message}</p>
          <div className="alert-footer">
            <div>
              {new Date(alert.timestamp).toLocaleString('en-IN', { 
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit'
              })} • Source: {alert.source}
            </div>
            {!alert.acknowledged && (
              <button 
                className="acknowledge-btn"
                onClick={() => acknowledgeAlert(alert.id)}
              >
                Acknowledge
              </button>
            )}
          </div>
        </div>
      ))}
      
      <div style={{ marginTop: '15px' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>Alert Summary</h3>
        <div style={{ 
          display: 'flex',
          gap: '10px',
          fontSize: '0.9rem'
        }}>
          <div style={{ 
            flex: 1, 
            padding: '10px', 
            backgroundColor: 'rgba(234, 67, 53, 0.1)', 
            borderRadius: 'var(--radius-sm)',
            textAlign: 'center'
          }}>
            <div style={{ fontWeight: 'bold' }}>{displayCounts.high}</div>
            <div>High</div>
          </div>
          <div style={{ 
            flex: 1, 
            padding: '10px', 
            backgroundColor: 'rgba(251, 188, 5, 0.1)', 
            borderRadius: 'var(--radius-sm)',
            textAlign: 'center'
          }}>
            <div style={{ fontWeight: 'bold' }}>{displayCounts.medium}</div>
            <div>Medium</div>
          </div>
          <div style={{ 
            flex: 1, 
            padding: '10px', 
            backgroundColor: 'rgba(66, 133, 244, 0.1)', 
            borderRadius: 'var(--radius-sm)',
            textAlign: 'center'
          }}>
            <div style={{ fontWeight: 'bold' }}>{displayCounts.low}</div>
            <div>Low</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPanel;

export default AlertsPanel;
