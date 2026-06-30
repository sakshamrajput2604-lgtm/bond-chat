import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, 
  KeyboardAvoidingView, Platform, SafeAreaView 
} from 'react-native';
import { io } from 'socket.io-client';
import { Ionicons } from '@expo/vector-icons';

// Important: Change this IP to your computer's local IP (e.g. 192.168.1.x)
// or the deployed Render URL (e.g. https://bond-backend.onrender.com)
const BACKEND_URL = 'http://192.168.1.15:3001'; 
const socket = io(BACKEND_URL, { autoConnect: false });

export default function App() {
  const [currentTab, setCurrentTab] = useState('chat');
  const [username, setUsername] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [backendUrlInput, setBackendUrlInput] = useState(BACKEND_URL);

  const [friendsList, setFriendsList] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [chatHistory, setChatHistory] = useState({});

  useEffect(() => {
    if (isLoggedIn) {
      socket.io.uri = backendUrlInput;
      socket.connect();
      socket.emit('register', username);

      socket.on('users_updated', (users) => {
        const others = users.filter(u => u.username !== username);
        setFriendsList(others);
      });

      socket.on('friend_request_received', (req) => {
        setFriendRequests(prev => [...prev, { id: Date.now(), ...req }]);
      });

      socket.on('receive_message', (msg) => {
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
        socket.disconnect();
        socket.off('users_updated');
        socket.off('friend_request_received');
        socket.off('receive_message');
      };
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.loginContainer}>
          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Welcome to Bond</Text>
            <Text style={styles.loginSubtitle}>Enter your details to join the chat</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Your Username"
              placeholderTextColor="#9ca3af"
              value={username}
              onChangeText={setUsername}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Backend URL (or keep default)"
              placeholderTextColor="#9ca3af"
              value={backendUrlInput}
              onChangeText={setBackendUrlInput}
            />

            <TouchableOpacity 
              style={styles.primaryButton}
              onPress={() => username.trim() && setIsLoggedIn(true)}
            >
              <Text style={styles.primaryButtonText}>Join Network</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Sub-components as functions for simplicity
  const renderHome = () => (
    <View style={styles.content}>
      <Text style={styles.pageTitle}>Welcome Back!</Text>
      <View style={styles.card}>
        <Ionicons name="people" size={24} color="#6366f1" />
        <View style={{marginLeft: 16}}>
          <Text style={styles.cardLabel}>Online Friends</Text>
          <Text style={styles.cardValue}>{friendsList.length}</Text>
        </View>
      </View>
      <View style={styles.card}>
        <Ionicons name="star" size={24} color="#f59e0b" />
        <View style={{marginLeft: 16}}>
          <Text style={styles.cardLabel}>Friend Requests</Text>
          <Text style={styles.cardValue}>{friendRequests.length}</Text>
        </View>
      </View>
    </View>
  );

  const renderFriends = () => {
    const [tab, setTab] = useState('requests');
    const [search, setSearch] = useState('');

    return (
      <View style={styles.content}>
        <Text style={styles.pageTitle}>Friends</Text>
        <View style={styles.tabBar}>
          <TouchableOpacity onPress={() => setTab('requests')} style={[styles.tab, tab==='requests' && styles.activeTab]}>
            <Text style={[styles.tabText, tab==='requests' && styles.activeTabText]}>Requests ({friendRequests.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTab('friends')} style={[styles.tab, tab==='friends' && styles.activeTab]}>
            <Text style={[styles.tabText, tab==='friends' && styles.activeTabText]}>Friends ({friendsList.length})</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTab('add')} style={[styles.tab, tab==='add' && styles.activeTab]}>
            <Text style={[styles.tabText, tab==='add' && styles.activeTabText]}>Add</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={{flex: 1}}>
          {tab === 'requests' && friendRequests.map(req => (
            <View key={req.id} style={styles.userItem}>
              <View style={styles.avatar}><Text style={styles.avatarText}>{req.from.charAt(0)}</Text></View>
              <View style={{flex: 1, marginHorizontal: 12}}>
                <Text style={styles.userName}>{req.from}</Text>
                <Text style={styles.userStatus}>{req.time}</Text>
              </View>
              <TouchableOpacity style={styles.smallButton} onPress={() => setFriendRequests(prev => prev.filter(r => r.id !== req.id))}>
                <Text style={styles.smallButtonText}>Accept</Text>
              </TouchableOpacity>
            </View>
          ))}
          {tab === 'requests' && friendRequests.length === 0 && <Text style={styles.emptyText}>No requests.</Text>}

          {tab === 'friends' && friendsList.map(friend => (
            <View key={friend.id} style={styles.userItem}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{friend.username.charAt(0)}</Text>
                {friend.online && <View style={styles.onlineBadge} />}
              </View>
              <View style={{flex: 1, marginHorizontal: 12}}>
                <Text style={styles.userName}>{friend.username}</Text>
                <Text style={styles.userStatus}>{friend.online ? 'Online' : 'Offline'}</Text>
              </View>
              <TouchableOpacity style={styles.smallButton} onPress={() => { setActiveChat(friend.username); setCurrentTab('chat'); }}>
                <Text style={styles.smallButtonText}>Chat</Text>
              </TouchableOpacity>
            </View>
          ))}
          {tab === 'friends' && friendsList.length === 0 && <Text style={styles.emptyText}>No online friends.</Text>}

          {tab === 'add' && (
            <View style={styles.cardColumn}>
              <Text style={{color: 'white', marginBottom: 12}}>Send a Friend Request</Text>
              <TextInput style={styles.input} placeholder="Username" placeholderTextColor="#9ca3af" value={search} onChangeText={setSearch} />
              <TouchableOpacity style={styles.primaryButton} onPress={() => {
                if (search.trim()) { socket.emit('send_friend_request', search); setSearch(''); }
              }}>
                <Text style={styles.primaryButtonText}>Send Request</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  const renderChat = () => {
    const [msg, setMsg] = useState('');
    const scrollViewRef = useRef(null);

    if (!activeChat) {
      return (
        <View style={[styles.content, {justifyContent: 'center', alignItems: 'center'}]}>
          <Ionicons name="chatbubbles" size={64} color="#6366f1" />
          <Text style={{color: 'white', fontSize: 18, marginTop: 16}}>Select a friend to chat</Text>
          <TouchableOpacity style={[styles.primaryButton, {marginTop: 24}]} onPress={() => setCurrentTab('friends')}>
            <Text style={styles.primaryButtonText}>Go to Friends</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const currentMessages = chatHistory[activeChat] || [];
    
    return (
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex: 1}}>
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActiveChat(null)} style={{marginRight: 16}}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.avatar}><Text style={styles.avatarText}>{activeChat.charAt(0)}</Text></View>
          <Text style={{color: 'white', fontSize: 18, fontWeight: 'bold', marginLeft: 12}}>{activeChat}</Text>
        </View>

        <ScrollView 
          style={styles.messagesArea} 
          ref={scrollViewRef}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({animated: true})}
        >
          {currentMessages.map(m => (
            <View key={m.id} style={[styles.messageWrapper, m.sent ? styles.sentWrapper : styles.receivedWrapper]}>
              <View style={[styles.messageBubble, m.sent ? styles.sentBubble : styles.receivedBubble]}>
                <Text style={styles.messageText}>{m.text}</Text>
                <Text style={styles.messageTime}>{m.time}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.inputArea}>
          <TextInput 
            style={styles.chatInput} 
            placeholder="Type a message 😋..." 
            placeholderTextColor="#9ca3af"
            value={msg}
            onChangeText={setMsg}
          />
          <TouchableOpacity style={styles.sendButton} onPress={() => {
            if (msg.trim()) {
              const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              socket.emit('send_message', { toUsername: activeChat, text: msg, time });
              setMsg('');
            }
          }}>
            <Ionicons name="send" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.main}>
        {currentTab === 'home' && renderHome()}
        {currentTab === 'friends' && renderFriends()}
        {currentTab === 'chat' && renderChat()}
      </View>
      
      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setCurrentTab('home')}>
          <Ionicons name="home" size={24} color={currentTab === 'home' ? '#6366f1' : '#9ca3af'} />
          <Text style={[styles.navText, currentTab === 'home' && {color: '#6366f1'}]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setCurrentTab('chat')}>
          <Ionicons name="chatbubble" size={24} color={currentTab === 'chat' ? '#6366f1' : '#9ca3af'} />
          <Text style={[styles.navText, currentTab === 'chat' && {color: '#6366f1'}]}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setCurrentTab('friends')}>
          <Ionicons name="people" size={24} color={currentTab === 'friends' ? '#6366f1' : '#9ca3af'} />
          <Text style={[styles.navText, currentTab === 'friends' && {color: '#6366f1'}]}>Friends</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0a0a0c' },
  loginContainer: { flex: 1, justifyContent: 'center', padding: 24 },
  loginCard: { backgroundColor: '#13131a', padding: 32, borderRadius: 24, borderWidth: 1, borderColor: '#272732' },
  loginTitle: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  loginSubtitle: { color: '#9ca3af', marginBottom: 24 },
  input: { backgroundColor: '#0a0a0c', color: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#272732', marginBottom: 16 },
  primaryButton: { backgroundColor: '#6366f1', padding: 16, borderRadius: 12, alignItems: 'center' },
  primaryButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  
  main: { flex: 1, backgroundColor: '#0a0a0c' },
  content: { flex: 1, padding: 24 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 24 },
  
  card: { flexDirection: 'row', backgroundColor: '#13131a', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#272732', marginBottom: 16, alignItems: 'center' },
  cardColumn: { backgroundColor: '#13131a', padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#272732', marginBottom: 16 },
  cardLabel: { color: '#9ca3af', fontSize: 14 },
  cardValue: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  
  tabBar: { flexDirection: 'row', marginBottom: 24, backgroundColor: '#13131a', borderRadius: 12, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  activeTab: { backgroundColor: '#6366f1' },
  tabText: { color: '#9ca3af', fontWeight: '600' },
  activeTabText: { color: 'white' },
  
  userItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#13131a', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#272732' },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#272732', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#6366f1', fontWeight: 'bold', fontSize: 18 },
  onlineBadge: { position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: '#22c55e', borderWidth: 2, borderColor: '#13131a' },
  userName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  userStatus: { color: '#9ca3af', fontSize: 13, marginTop: 4 },
  smallButton: { backgroundColor: '#6366f1', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  smallButtonText: { color: 'white', fontWeight: 'bold' },
  emptyText: { color: '#9ca3af', textAlign: 'center', marginTop: 24 },
  
  chatHeader: { flexDirection: 'row', alignItems: 'center', padding: 20, backgroundColor: '#13131a', borderBottomWidth: 1, borderBottomColor: '#272732' },
  messagesArea: { flex: 1, padding: 20 },
  messageWrapper: { marginBottom: 16, maxWidth: '80%' },
  sentWrapper: { alignSelf: 'flex-end' },
  receivedWrapper: { alignSelf: 'flex-start' },
  messageBubble: { padding: 16, borderRadius: 16 },
  sentBubble: { backgroundColor: '#6366f1', borderBottomRightRadius: 4 },
  receivedBubble: { backgroundColor: '#13131a', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#272732' },
  messageText: { color: 'white', fontSize: 15, lineHeight: 22 },
  messageTime: { color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 8, alignSelf: 'flex-end' },
  
  inputArea: { flexDirection: 'row', padding: 16, backgroundColor: '#13131a', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#272732' },
  chatInput: { flex: 1, backgroundColor: '#0a0a0c', color: 'white', padding: 12, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#272732', marginRight: 12 },
  sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  
  bottomNav: { flexDirection: 'row', backgroundColor: '#13131a', paddingBottom: Platform.OS === 'ios' ? 24 : 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#272732' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navText: { color: '#9ca3af', fontSize: 12, marginTop: 4, fontWeight: '500' }
});
