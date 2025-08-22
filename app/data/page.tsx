import Sidebar from '@/components/Sidebar';
import TimeSeriesChart from '@/components/DataVisualization/TimeSeriesChart';
import ParticleFluxChart from '@/components/DataVisualization/ParticleFluxChart';
import CMETracker from '@/components/DataVisualization/CMETracker';

export const metadata = {
  title: 'Data | Aditya-L1 CME Detection and Alert System',
  description: 'Solar data visualization and analysis tools',
};

export default function DataPage() {
  return (
    <div className="main-content">
      <Sidebar />
      <div className="content-area">
        <h1>Solar Data Analysis</h1>
        <p className="timestamp">Current Time: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Data Sources</h2>
            <div>
              <select style={{ padding: '5px', marginRight: '10px' }}>
                <option>Last 24 Hours</option>
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
                <option>Custom Range</option>
              </select>
              <button className="btn btn-secondary">Refresh</button>
            </div>
          </div>
          <div className="card-content">
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1, padding: '10px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                <h3>SUIT Data</h3>
                <p>Solar Ultraviolet Imaging Telescope</p>
                <p><strong>Status:</strong> Active</p>
                <p><strong>Last Update:</strong> {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                <button className="btn btn-secondary" style={{ marginTop: '10px' }}>View Data</button>
              </div>
              
              <div style={{ flex: 1, padding: '10px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                <h3>ASPEX Data</h3>
                <p>Aditya Solar Wind Particle Experiment</p>
                <p><strong>Status:</strong> Active</p>
                <p><strong>Last Update:</strong> {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                <button className="btn btn-secondary" style={{ marginTop: '10px' }}>View Data</button>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Solar Wind Parameters</h2>
              <button className="btn btn-secondary">Export</button>
            </div>
            <div className="card-content">
              <TimeSeriesChart />
            </div>
          </div>
          
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Particle Flux</h2>
              <button className="btn btn-secondary">Export</button>
            </div>
            <div className="card-content">
              <ParticleFluxChart />
            </div>
          </div>
        </div>
        
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">CME Tracking</h2>
            <button className="btn btn-secondary">View All</button>
          </div>
          <div className="card-content">
            <CMETracker />
          </div>
        </div>
      </div>
    </div>
  );
}
