import React, { useState, useRef, useEffect } from 'react';
import { Search, Send, Smile, Paperclip, MoreVertical, Phone, Video } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

export default function ChatArea({ socket, username, friends, activeChat, setActiveChat }) {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Store messages: { [friendUsername]: [ {id, text, time, sent}, ... ] }
  const [chatHistory, setChatHistory] = useState({});

  useEffect(() => {
    socket.on('receive_message', (msg) => {
      // msg: { id, from, to, text, time }
      const isSentByMe = msg.from === username;
      const partner = isSentByMe ? msg.to : msg.from;
      
      setChatHistory(prev => {
        const history = prev[partner] || [];
        return {
          ...prev,
          [partner]: [...history, { id: msg.id, text: msg.text, time: msg.time, sent: isSentByMe }]
        };
      });
    });

    return () => {
      socket.off('receive_message');
    };
  }, [socket, username]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, activeChat]);

  const handleSend = () => {
    if (message.trim() && activeChat) {
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      socket.emit('send_message', { toUsername: activeChat, text: message, time });
      setMessage('');
      setShowEmojiPicker(false);
    }
  };

  const onEmojiClick = (emojiObject) => {
    setMessage(prev => prev + emojiObject.emoji);
  };

  const currentMessages = activeChat && chatHistory[activeChat] ? chatHistory[activeChat] : [];
  const activeUser = friends.find(f => f.username === activeChat);

  return (
    <div className="chat-layout">
      {/* Sidebar for chat list */}
      <div className="chat-sidebar">
        <div className="chat-search">
          <div className="search-input-wrapper">
            <Search size={18} />
            <input type="text" className="search-input" placeholder="Search friends..." />
          </div>
        </div>
        
        <div className="chat-list">
          {friends.length === 0 && (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
              No friends online yet.
            </div>
          )}
          {friends.map(chat => {
            const lastMsg = chatHistory[chat.username] ? chatHistory[chat.username][chatHistory[chat.username].length - 1] : null;
            return (
              <div 
                key={chat.id} 
                className={`chat-item ${activeChat === chat.username ? 'active' : ''}`}
                onClick={() => setActiveChat(chat.username)}
              >
                <div className="avatar" style={{ width: '40px', height: '40px', fontSize: '16px', position: 'relative' }}>
                  {chat.username.charAt(0).toUpperCase()}
                  {chat.online && <div style={{ position: 'absolute', bottom: 0, right: 0, width: '10px', height: '10px', background: 'var(--success)', borderRadius: '50%', border: '2px solid var(--bg-secondary)' }}></div>}
                </div>
                <div className="chat-item-info">
                  <div className="chat-item-header">
                    <span className="chat-item-name">{chat.username}</span>
                    <span className="chat-item-time">{lastMsg ? lastMsg.time : ''}</span>
                  </div>
                  <div className="chat-item-last-message">
                    {lastMsg ? lastMsg.text : 'Click to chat'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main chat area */}
      {activeChat && activeUser ? (
        <div className="chat-area">
          <div className="chat-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div className="avatar" style={{ width: '44px', height: '44px' }}>{activeUser.username.charAt(0).toUpperCase()}</div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '600' }}>{activeUser.username}</h2>
                <span style={{ fontSize: '13px', color: activeUser.online ? 'var(--success)' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {activeUser.online && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></div>}
                  {activeUser.online ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', color: 'var(--text-secondary)' }}>
              <button className="action-btn"><Phone size={20} /></button>
              <button className="action-btn"><Video size={20} /></button>
              <button className="action-btn"><MoreVertical size={20} /></button>
            </div>
          </div>

          <div className="messages-area">
            {currentMessages.length === 0 && (
              <div className="empty-chat">
                <div className="empty-chat-icon"><Smile size={40} /></div>
                <h2>Say hi to {activeUser.username}!</h2>
                <p>Send a message to start the conversation.</p>
              </div>
            )}
            {currentMessages.map(msg => (
              <div key={msg.id} className={`message-wrapper ${msg.sent ? 'sent' : ''}`}>
                {!msg.sent && <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>{activeUser.username.charAt(0).toUpperCase()}</div>}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className="message-content">
                    {msg.text}
                  </div>
                  <span className="message-time">{msg.time}</span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area" style={{ position: 'relative' }}>
            {showEmojiPicker && (
              <div className="emoji-picker-container">
                <EmojiPicker onEmojiClick={onEmojiClick} theme="dark" />
              </div>
            )}
            <div className="input-container">
              <button className="action-btn" style={{ padding: '4px' }}>
                <Paperclip size={20} />
              </button>
              <input 
                type="text" 
                className="message-input" 
                placeholder="Type a message..." 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              />
              <button 
                className="action-btn" 
                style={{ padding: '4px', color: showEmojiPicker ? 'var(--accent)' : '' }}
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              >
                <Smile size={20} />
              </button>
              <button className="send-btn" onClick={handleSend}>
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="empty-chat" style={{ background: 'var(--bg-main)' }}>
          <div className="empty-chat-icon"><Smile size={40} /></div>
          <h2>Your Messages</h2>
          <p>Select a friend to start chatting.</p>
        </div>
      )}
    </div>
  );
}
