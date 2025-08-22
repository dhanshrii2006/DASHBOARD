import React from 'react';

const CMEDetector: React.FC = () => {
  return (
    <div>
      <div style={{ 
        border: '1px solid var(--border-color)', 
        borderRadius: 'var(--radius-sm)',
        padding: '10px',
        marginBottom: '15px',
        backgroundColor: 'rgba(52, 168, 83, 0.1)'
      }}>
        <div style={{ marginBottom: '10px', fontWeight: 'bold' }}>CME Detection Status:</div>
        <div style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div style={{ 
            width: '15px', 
            height: '15px', 
            borderRadius: '50%', 
            backgroundColor: 'var(--accent-color)' 
          }}></div>
          <span>No active CMEs detected</span>
        </div>
      </div>
      
      <div style={{ 
        height: '180px', 
        backgroundColor: 'rgba(0, 0, 0, 0.05)', 
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '15px'
      }}>
        <p>SUIT Instrument Solar Imagery (Latest)</p>
      </div>
      
      <div style={{ fontSize: '0.9rem' }}>
        <h3 style={{ marginBottom: '10px' }}>Recent Activity</h3>
        <div style={{ 
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          padding: '10px'
        }}>
          <div style={{ marginBottom: '5px', fontWeight: 'bold' }}>2025-08-20 14:30 IST</div>
          <p>C2.5 solar flare detected in active region AR13456</p>
        </div>
      </div>
    </div>
  );
};

export default CMEDetector;
