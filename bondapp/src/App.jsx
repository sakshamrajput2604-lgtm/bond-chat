import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Sidebar from './components/Sidebar';
import Home from './components/Home';
import ChatArea from './components/ChatArea';
import Friends from './components/Friends';
import './index.css';

// Use the environment variable if deployed, otherwise fallback to local network dynamic URL
const backendUrl = import.meta.env.VITE_BACKEND_URL;
const socketUrl = backendUrl || (window.location.hostname === 'localhost' ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`);
const socket = io(socketUrl, { autoConnect: false });

function App() {
  const [currentTab, setCurrentTab] = useState('chat');
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // App state
  const [friendsList, setFriendsList] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    if (isLoggedIn) {
      socket.connect();
      socket.emit('register', username);

      socket.on('users_updated', (users) => {
        // filter out self
        const others = users.filter(u => u.username !== username);
        setFriendsList(others);
      });

      socket.on('friend_request_received', (req) => {
        setFriendRequests(prev => [...prev, { id: Date.now(), ...req }]);
      });

      return () => {
        socket.disconnect();
        socket.off('users_updated');
        socket.off('friend_request_received');
      };
    }
  }, [isLoggedIn, username]);

  if (!isLoggedIn) {
    return (
      <div className="login-container" style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
        <div style={{ background: 'var(--bg-secondary)', padding: '40px', borderRadius: '24px', width: '400px', border: '1px solid var(--border)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
          <h1 style={{ marginBottom: '8px', fontSize: '28px', background: 'linear-gradient(to right, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Welcome to Bond</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Enter a username to join the chat</p>
          
          <input 
            type="text" 
            placeholder="Your Username" 
            value={username}
            onChange={e => setUsername(e.target.value)}
            style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'white', fontSize: '16px', marginBottom: '24px', outline: 'none' }}
            onKeyPress={e => e.key === 'Enter' && username.trim() && setIsLoggedIn(true)}
          />
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '16px', fontSize: '16px', justifyContent: 'center' }}
            onClick={() => username.trim() && setIsLoggedIn(true)}
          >
            Join Network
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} username={username} />
      <div className="main-content">
        {currentTab === 'home' && <Home friendsCount={friendsList.length} requestCount={friendRequests.length} />}
        {currentTab === 'chat' && (
          <ChatArea 
            socket={socket} 
            username={username} 
            friends={friendsList}
            activeChat={activeChat}
            setActiveChat={setActiveChat}
          />
        )}
        {currentTab === 'friends' && (
          <Friends 
            socket={socket} 
            username={username}
            friendsList={friendsList} 
            friendRequests={friendRequests}
            setFriendRequests={setFriendRequests}
            onMessage={(friendUsername) => {
              setActiveChat(friendUsername);
              setCurrentTab('chat');
            }}
          />
        )}
        {currentTab === 'settings' && (
          <div style={{ padding: '32px', color: 'var(--text-secondary)' }}>
            <h1 className="page-title" style={{ color: 'var(--text-main)', marginBottom: '24px' }}>Settings</h1>
            <p>You are logged in as <b style={{ color: 'var(--accent)' }}>{username}</b></p>
            <button className="btn btn-danger" style={{ marginTop: '24px' }} onClick={() => setIsLoggedIn(false)}>Log Out</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
