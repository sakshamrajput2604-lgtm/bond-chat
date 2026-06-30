import React from 'react';
import { Users, MessageCircle, Activity, Star } from 'lucide-react';

export default function Home({ friendsCount = 0, requestCount = 0 }) {
  const stats = [
    { icon: Users, label: 'Online Friends', value: friendsCount, color: '#6366f1' },
    { icon: Star, label: 'New Requests', value: requestCount, color: '#f59e0b' },
    { icon: Activity, label: 'Active Sessions', value: '1', color: '#10b981' }
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <h1 className="page-title">Welcome Back!</h1>
      </div>
      <div className="scroll-container">
        <div className="home-grid">
          {stats.map((stat, idx) => (
            <div className="stat-card" key={idx}>
              <div className="stat-icon" style={{ color: stat.color, background: `${stat.color}15` }}>
                <stat.icon size={28} />
              </div>
              <div className="stat-info">
                <h3>{stat.label}</h3>
                <p>{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ marginTop: '40px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '20px', fontWeight: '600' }}>Recent Activity</h2>
          <div style={{ background: 'var(--bg-secondary)', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)' }}>
            <p style={{ color: 'var(--text-secondary)' }}>You are connected to the Bond network.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
