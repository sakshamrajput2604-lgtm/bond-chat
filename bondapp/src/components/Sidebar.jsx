import React from 'react';
import { MessageSquare, Users, Home, Settings } from 'lucide-react';

export default function Sidebar({ currentTab, setCurrentTab, username }) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'chat', icon: MessageSquare, label: 'Chat' },
    { id: 'friends', icon: Users, label: 'Friends' },
    { id: 'settings', icon: Settings, label: 'Settings' }
  ];

  return (
    <div className="sidebar">
      <div className="avatar" style={{ marginBottom: '24px', background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white' }} title={username}>
        {username ? username.charAt(0).toUpperCase() : 'B'}
      </div>
      
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`nav-item ${currentTab === tab.id ? 'active' : ''}`}
          onClick={() => setCurrentTab(tab.id)}
          title={tab.label}
        >
          <tab.icon size={24} />
          {tab.badge && <span className="badge"></span>}
        </button>
      ))}
    </div>
  );
}
