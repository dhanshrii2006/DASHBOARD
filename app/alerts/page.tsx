import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Alerts | Aditya-L1 CME Detection and Alert System',
  description: 'Solar event alerts and notifications for space weather monitoring',
};

export default function AlertsPage() {
  return (
    <div className="main-content">
      <Sidebar />
      <div className="content-area">
        <h1>Solar Event Alerts</h1>
        <p className="timestamp">Current Time: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        
        <div className="alert alert-info">
          <div>
            <strong>System Notice:</strong> Alert system is operational and monitoring for solar events.
          </div>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Active Alerts</h2>
            <div>
              <button className="btn btn-secondary" style={{ marginRight: '10px' }}>Configure</button>
              <button className="btn">Create Alert</button>
            </div>
          </div>
          <div className="card-content">
            <div className="alert alert-warning">
              <div>
                <strong>High-Speed Solar Wind:</strong> Speed exceeding 650 km/s detected at {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                <div><small>Source: ASPEX Instrument</small></div>
                <button className="btn btn-secondary" style={{ marginTop: '10px' }}>Acknowledge</button>
              </div>
            </div>
            
            <div className="alert alert-error">
              <div>
                <strong>CME Detected:</strong> Earth-directed CME detected at {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                <div><small>Source: SUIT Instrument</small></div>
                <button className="btn btn-secondary" style={{ marginTop: '10px' }}>Acknowledge</button>
              </div>
            </div>
            
            <p style={{ marginTop: '20px' }}>Total active alerts: 2</p>
          </div>
        </div>
        
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Alert History</h2>
            <button className="btn btn-secondary">Export</button>
          </div>
          <div className="card-content">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Alert</th>
                  <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Time (IST)</th>
                  <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Severity</th>
                  <th style={{ textAlign: 'left', padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>CME Detected</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>2025-08-21 14:30:00 IST</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>High</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Active</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>High-Speed Solar Wind</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>2025-08-21 10:15:00 IST</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Medium</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Active</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Solar Flare Detected</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>2025-08-20 08:45:00 IST</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Low</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid var(--border-color)' }}>Resolved</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
