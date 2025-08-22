import React from 'react';
import Link from 'next/link';

const Sidebar: React.FC = () => {
  return (
    <div className="sidebar">
      <div style={{ padding: '0 20px' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Aditya-L1</h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '30px' }}>
          CME Detection and Alert System
        </p>
      </div>
      
      <nav>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li>
            <Link href="/dashboard" 
                  style={{ 
                    display: 'block', 
                    padding: '12px 20px', 
                    borderLeft: '4px solid transparent',
                    marginBottom: '5px',
                    fontWeight: 500
                  }}>
              Dashboard
            </Link>
          </li>
          <li>
            <Link href="/detection"
                  style={{ 
                    display: 'block', 
                    padding: '12px 20px', 
                    borderLeft: '4px solid transparent',
                    marginBottom: '5px',
                    fontWeight: 500
                  }}>
              CME Detection
            </Link>
          </li>
          <li>
            <Link href="/alerts"
                  style={{ 
                    display: 'block', 
                    padding: '12px 20px', 
                    borderLeft: '4px solid transparent',
                    marginBottom: '5px',
                    fontWeight: 500
                  }}>
              Alerts
            </Link>
          </li>
          <li>
            <Link href="/data"
                  style={{ 
                    display: 'block', 
                    padding: '12px 20px', 
                    borderLeft: '4px solid transparent',
                    marginBottom: '5px',
                    fontWeight: 500
                  }}>
              Data Analysis
            </Link>
          </li>
        </ul>
      </nav>
      
      <div style={{ padding: '20px', marginTop: 'auto', borderTop: '1px solid var(--border-color)' }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Last Updated: {new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '5px' }}>
          Version 1.0.0
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
