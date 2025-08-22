import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'CME Detection | Aditya-L1 CME Detection and Alert System',
  description: 'Advanced CME detection tools using Aditya-L1 data',
};

export default function DetectionPage() {
  return (
    <div className="main-content">
      <Sidebar />
      <div className="content-area">
        <h1>CME Detection and Analysis</h1>
        <p className="timestamp">Current Time: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
        
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">CME Detection Tool</h2>
            <div>
              <button className="btn btn-secondary" style={{ marginRight: '10px' }}>Upload Image</button>
              <button className="btn">Detect CMEs</button>
            </div>
          </div>
          <div className="card-content">
            <div className="upload-area">
              <p>Drag and drop SUIT images here or click "Upload Image" to analyze for CME events.</p>
            </div>
            
            <div className="results-area" style={{ marginTop: '20px' }}>
              <h3>Detection Results</h3>
              <p>No CME detection performed yet. Upload an image to start detection.</p>
            </div>
          </div>
        </div>
        
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h2 className="card-title">Recent Detections</h2>
            <button className="btn btn-secondary">View History</button>
          </div>
          <div className="card-content">
            <p>Recent CME detection results will be displayed here.</p>
            {/* This will display a table of recent detections */}
          </div>
        </div>
      </div>
    </div>
  );
}
