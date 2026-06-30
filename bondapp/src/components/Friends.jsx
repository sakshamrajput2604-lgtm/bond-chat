import React, { useState } from 'react';
import { UserPlus, UserCheck, X } from 'lucide-react';

export default function Friends({ socket, username, friendsList, friendRequests, setFriendRequests, onMessage }) {
  const [activeTab, setActiveTab] = useState('requests');
  const [searchUsername, setSearchUsername] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  const handleSendRequest = () => {
    if (searchUsername.trim() && searchUsername !== username) {
      socket.emit('send_friend_request', searchUsername);
      setRequestSent(true);
      setTimeout(() => setRequestSent(false), 3000);
      setSearchUsername('');
    }
  };

  const handleAcceptRequest = (reqId) => {
    // In a real app, you would notify backend that request is accepted.
    // Here we just remove it from the list.
    setFriendRequests(prev => prev.filter(r => r.id !== reqId));
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <h1 className="page-title">Friends</h1>
      </div>
      
      <div className="scroll-container">
        <div className="friends-container">
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'requests' ? 'active' : ''}`}
              onClick={() => setActiveTab('requests')}
            >
              Friend Requests 
              {friendRequests.length > 0 && (
                <span style={{ marginLeft: '6px', background: 'var(--danger)', padding: '2px 6px', borderRadius: '8px', fontSize: '11px', color: 'white' }}>
                  {friendRequests.length}
                </span>
              )}
            </button>
            <button 
              className={`tab ${activeTab === 'friends' ? 'active' : ''}`}
              onClick={() => setActiveTab('friends')}
            >
              My Friends ({friendsList.length})
            </button>
            <button 
              className={`tab ${activeTab === 'add' ? 'active' : ''}`}
              onClick={() => setActiveTab('add')}
            >
              Add Friend
            </button>
          </div>

          <div className="user-list">
            {activeTab === 'requests' && friendRequests.map(req => (
              <div className="user-card" key={req.id}>
                <div className="user-info">
                  <div className="avatar">{req.from.charAt(0).toUpperCase()}</div>
                  <div className="user-details">
                    <h4>{req.from}</h4>
                    <p>Sent a friend request at {req.time}</p>
                  </div>
                </div>
                <div className="actions">
                  <button className="btn btn-primary" onClick={() => handleAcceptRequest(req.id)}>
                    <UserCheck size={16} /> Accept
                  </button>
                  <button className="btn btn-secondary" onClick={() => setFriendRequests(prev => prev.filter(r => r.id !== req.id))}>
                    <X size={16} /> Decline
                  </button>
                </div>
              </div>
            ))}
            
            {activeTab === 'requests' && friendRequests.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No pending friend requests.
              </div>
            )}

            {activeTab === 'friends' && friendsList.map(friend => (
              <div className="user-card" key={friend.id}>
                <div className="user-info">
                  <div className={`avatar ${friend.online ? 'online' : ''}`}>{friend.username.charAt(0).toUpperCase()}</div>
                  <div className="user-details">
                    <h4>{friend.username}</h4>
                    <p>{friend.online ? 'Online' : 'Offline'}</p>
                  </div>
                </div>
                <div className="actions">
                  <button className="btn btn-secondary" onClick={() => onMessage(friend.username)}>Message</button>
                </div>
              </div>
            ))}

            {activeTab === 'friends' && friendsList.length === 0 && (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                You have no friends online right now. Tell them to join!
              </div>
            )}

            {activeTab === 'add' && (
              <div style={{ padding: '24px', background: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border)' }}>
                <h3 style={{ marginBottom: '16px' }}>Send Friend Request</h3>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input 
                    type="text" 
                    placeholder="Enter friend's username" 
                    value={searchUsername}
                    onChange={(e) => setSearchUsername(e.target.value)}
                    style={{ flex: 1, padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '14px', outline: 'none' }}
                  />
                  <button className="btn btn-primary" onClick={handleSendRequest}>
                    <UserPlus size={16} style={{ marginRight: '6px' }} /> Send Request
                  </button>
                </div>
                {requestSent && <p style={{ color: 'var(--success)', marginTop: '12px', fontSize: '14px' }}>Friend request sent!</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
