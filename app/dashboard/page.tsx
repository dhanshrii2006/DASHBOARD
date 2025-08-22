import Sidebar from '@/components/Sidebar';
import SolarWindChart from '@/components/Dashboard/SolarWindChart';
import AlertsPanel from '@/components/Dashboard/AlertsPanel';
import ParticleFluxChart from '@/components/DataVisualization/ParticleFluxChart';
import CMETracker from '@/components/DataVisualization/CMETracker';

export const metadata = {
  title: 'Dashboard | Aditya-L1 CME Detection and Alert System',
  description: 'Main dashboard for monitoring solar activity from Aditya-L1',
};

export default function DashboardPage() {
  return (
    <div className="main-content">
      <Sidebar />
      <div className="content-area">
        <h1>Aditya-L1 Solar Monitoring Dashboard</h1>
        <p className="timestamp">Current Time: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        
        <div className="dashboard-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Solar Wind</h2>
              <button className="btn btn-secondary">Refresh</button>
            </div>
            <div className="card-content">
              <SolarWindChart />
            </div>
          </div>
          
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Particle Flux</h2>
              <button className="btn btn-secondary">Analyze</button>
            </div>
            <div className="card-content">
              <ParticleFluxChart />
            </div>
          </div>
          
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">CME Tracking</h2>
              <button className="btn btn-secondary">View All</button>
            </div>
            <div className="card-content">
              <CMETracker />
            </div>
          </div>
          
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Alerts</h2>
              <button className="btn btn-secondary">Manage</button>
            </div>
            <div className="card-content">
              <AlertsPanel />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
