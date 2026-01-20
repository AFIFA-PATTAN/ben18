import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import api from '../utils/api'
import './Chat.css'

const Chat = () => {
  const { user } = useAuth()
  const { socket } = useSocket()
  const [searchParams] = useSearchParams()
  const selectedUserId = searchParams.get('user')

  const [conversations, setConversations] = useState([])
  const [connectedUsers, setConnectedUsers] = useState([])
  const [selectedConversation, setSelectedConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    fetchConversations()
    fetchConnectedUsers()
  }, [])

  useEffect(() => {
    if (selectedUserId && conversations.length > 0) {
      const conversation = conversations.find(c => {
        const otherUser = getOtherUser(c)
        return otherUser?._id === selectedUserId
      })
      if (conversation) {
        setSelectedConversation(conversation)
      }
    }
  }, [selectedUserId, conversations])

  useEffect(() => {
    if (selectedConversation && !selectedConversation.isNew) {
      fetchMessages(selectedConversation._id)
    } else if (selectedConversation && selectedConversation.isNew) {
      // Clear messages for new conversations
      setMessages([])
    }
  }, [selectedConversation])

  useEffect(() => {
    if (socket) {
      socket.on('receive-message', (message) => {
        // Add message if it's for the current conversation
        if (message.conversationId === selectedConversation?._id) {
          setMessages(prev => [...prev, message])
        }
        // Update conversations list
        fetchConversations()
      })

      return () => {
        socket.off('receive-message')
      }
    }
  }, [socket, selectedConversation])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const fetchConversations = async () => {
    try {
      const response = await api.get(`/chat/conversations/${user._id}`)
      // Handle response structure {success: true, data: [...]}
      const conversationsData = response.data?.data || response.data || []
      setConversations(Array.isArray(conversationsData) ? conversationsData : [])
    } catch (error) {
      console.error('Error fetching conversations:', error)
      setConversations([])
    } finally {
      setLoading(false)
    }
  }

  const fetchConnectedUsers = async () => {
    try {
      const response = await api.get('/connections')
      // Handle different response structures
      const connectionsData = response.data?.data || response.data || []
      const connections = Array.isArray(connectionsData) ? connectionsData : []
      
      // Get only accepted connections
      const acceptedConnections = connections.filter(conn => conn.status === 'accepted')
      
      // Extract the other user from each connection
      const users = acceptedConnections.map(conn => {
        // If current user is requester, get recipient; otherwise get requester
        return conn.requester?._id === user?._id ? conn.recipient : conn.requester
      }).filter(Boolean) // Remove any null/undefined
      
      setConnectedUsers(users)
    } catch (error) {
      console.error('Error fetching connected users:', error)
      setConnectedUsers([])
    }
  }

  const fetchMessages = async (conversationId) => {
    try {
      const response = await api.get(`/chat/messages/${conversationId}`)
      const messagesData = response.data?.data || response.data || []
      setMessages(Array.isArray(messagesData) ? messagesData : [])
    } catch (error) {
      console.error('Error fetching messages:', error)
      setMessages([])
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !selectedConversation) return

    try {
      // Use getOtherUser helper to handle both conversation formats
      const otherUser = getOtherUser(selectedConversation)
      
      console.log('Sending message:', {
        currentUser: user._id,
        otherUser: otherUser,
        selectedConversation: selectedConversation
      })
      
      if (!otherUser || !otherUser._id) {
        console.error('Cannot find other user in conversation')
        alert('Cannot send message: recipient not found')
        return
      }
      
      if (!user || !user._id) {
        console.error('Current user not found')
        alert('Cannot send message: you are not logged in')
        return
      }
      
      const messagePayload = {
        sender: user._id,
        receiver: otherUser._id,
        content: newMessage
      }
      
      console.log('Sending message payload:', messagePayload)
      
      const response = await api.post('/chat/messages', messagePayload)

      console.log('Message sent successfully:', response.data)

      // Get the message data from response
      const messageData = response.data?.data || response.data

      // If this was a new conversation, update it with the real conversation ID
      if (selectedConversation.isNew) {
        await fetchConversations()
        // Find the new conversation
        const newConv = await api.get(`/chat/conversations/${user._id}`)
        const conversationsData = newConv.data?.data || newConv.data || []
        const conversation = conversationsData.find(conv => 
          conv.lastMessage?.sender?._id === otherUser._id || 
          conv.lastMessage?.receiver?._id === otherUser._id
        )
        if (conversation) {
          setSelectedConversation(conversation)
        }
      }

      // Emit socket event
      if (socket) {
        socket.emit('send-message', {
          conversationId: messageData.chatSession || selectedConversation._id,
          receiver: otherUser._id,
          message: messageData
        })
      }

      setMessages(prev => [...prev, messageData])
      setNewMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
      console.error('Error details:', error.response?.data)
      alert('Failed to send message: ' + (error.response?.data?.message || error.message))
    }
  }

  const getOtherUser = (conversation) => {
    console.log('getOtherUser - conversation:', conversation)
    console.log('getOtherUser - current user:', user)
    
    // Handle new conversation format (when clicking connected user)
    if (conversation.participants) {
      const otherUser = conversation.participants.find(p => p._id !== user._id)
      console.log('getOtherUser - found in participants:', otherUser)
      return otherUser
    }
    
    // Handle backend aggregation format
    if (conversation.lastMessage) {
      const msg = conversation.lastMessage
      console.log('getOtherUser - lastMessage:', msg)
      
      // Check sender
      if (msg.sender && typeof msg.sender === 'object' && msg.sender._id !== user._id) {
        console.log('getOtherUser - found sender:', msg.sender)
        return msg.sender
      }
      
      // Check receiver
      if (msg.receiver && typeof msg.receiver === 'object' && msg.receiver._id !== user._id) {
        console.log('getOtherUser - found receiver:', msg.receiver)
        return msg.receiver
      }
      
      // Check senderInfo array
      if (msg.senderInfo && msg.senderInfo[0]?._id !== user._id) {
        console.log('getOtherUser - found in senderInfo:', msg.senderInfo[0])
        return msg.senderInfo[0]
      }
      
      // Check receiverInfo array
      if (msg.receiverInfo && msg.receiverInfo[0]?._id !== user._id) {
        console.log('getOtherUser - found in receiverInfo:', msg.receiverInfo[0])
        return msg.receiverInfo[0]
      }
    }
    
    console.error('getOtherUser - Could not find other user!')
    return { name: 'Unknown', _id: null }
  }

  const formatTime = (date) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now - d

    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="chat-page">
      <div className="chat-container">
        {/* Sidebar */}
        <aside className="chat-sidebar">
          <div className="sidebar-header">
            <h2>💬 Messages</h2>
          </div>

          {/* Connected Users Section */}
          {connectedUsers.length > 0 && (
            <div className="connected-users-section">
              <h3 className="section-title">Connected Users</h3>
              <div className="connected-users-list">
                {connectedUsers.map(connectedUser => {
                  // Check if there's already a conversation with this user
                  const existingConversation = conversations.find(conv => {
                    const otherUser = getOtherUser(conv)
                    return otherUser?._id === connectedUser._id
                  })
                  
                  return (
                    <div
                      key={connectedUser._id}
                      className={`conversation-item ${selectedConversation?._id === existingConversation?._id ? 'active' : ''}`}
                      onClick={() => {
                        if (existingConversation) {
                          setSelectedConversation(existingConversation)
                        } else {
                          // Create a temporary conversation object for new chats
                          setSelectedConversation({
                            _id: 'new',
                            participants: [user, connectedUser],
                            isNew: true
                          })
                        }
                      }}
                    >
                      <div className="conversation-avatar">
                        {connectedUser.avatar ? (
                          <img 
                            src={`/src/ProfilePics/${connectedUser.avatar}`} 
                            alt={connectedUser.name}
                            className="conversation-avatar-image"
                          />
                        ) : (
                          connectedUser.name?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      <div className="conversation-info">
                        <div className="conversation-name">{connectedUser.name || 'Unknown User'}</div>
                        <div className="conversation-preview">
                          {existingConversation?.lastMessage?.content || 'Start chatting'}
                        </div>
                      </div>
                      {existingConversation?.lastMessage && (
                        <div className="conversation-time">
                          {formatTime(existingConversation.lastMessage.createdAt)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Recent Conversations Section */}
          <div className="conversations-section">
            {conversations.length > 0 && <h3 className="section-title">Recent Chats</h3>}
            <div className="conversations-list">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : conversations.length === 0 && connectedUsers.length === 0 ? (
                <div className="empty-state">
                  <p>No connections yet</p>
                  <small>Connect with peers to start chatting!</small>
                </div>
              ) : conversations.length === 0 ? (
                <div className="empty-state">
                  <p>No conversations yet</p>
                  <small>Click on a connected user to start chatting!</small>
                </div>
              ) : (
                conversations.map(conversation => {
                  const otherUser = getOtherUser(conversation)
                  // Don't show if already in connected users list
                  const isInConnectedList = connectedUsers.some(cu => cu._id === otherUser?._id)
                  if (isInConnectedList) return null
                  
                  return (
                    <div
                      key={conversation._id}
                      className={`conversation-item ${selectedConversation?._id === conversation._id ? 'active' : ''}`}
                      onClick={() => setSelectedConversation(conversation)}
                    >
                      <div className="conversation-avatar">
                        {otherUser?.avatar ? (
                          <img 
                            src={`/src/ProfilePics/${otherUser.avatar}`} 
                            alt={otherUser.name}
                            className="conversation-avatar-image"
                          />
                        ) : (
                          otherUser?.name?.charAt(0).toUpperCase() || 'U'
                        )}
                      </div>
                      <div className="conversation-info">
                        <div className="conversation-name">{otherUser?.name || 'Unknown User'}</div>
                        <div className="conversation-preview">
                          {conversation.lastMessage?.content || 'Start chatting'}
                        </div>
                      </div>
                      {conversation.lastMessage && (
                        <div className="conversation-time">
                          {formatTime(conversation.lastMessage.createdAt)}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="chat-main">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="chat-header">
                <div className="chat-user-info">
                  <div className="chat-avatar">
                    {getOtherUser(selectedConversation)?.avatar ? (
                      <img 
                        src={`/src/ProfilePics/${getOtherUser(selectedConversation).avatar}`} 
                        alt={getOtherUser(selectedConversation).name}
                        className="chat-avatar-image"
                      />
                    ) : (
                      getOtherUser(selectedConversation)?.name?.charAt(0).toUpperCase() || 'U'
                    )}
                  </div>
                  <div>
                    <h3>{getOtherUser(selectedConversation)?.name || 'Unknown User'}</h3>
                    <span className="status">Online</span>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="messages-area">
                {messages.length === 0 ? (
                  <div className="empty-messages">
                    <p>No messages yet</p>
                    <small>Send a message to start the conversation</small>
                  </div>
                ) : (
                  messages.map(message => (
                    <div
                      key={message._id}
                      className={`message ${message.sender._id === user._id ? 'sent' : 'received'}`}
                    >
                      <div className="message-content">
                        {message.content}
                      </div>
                      <div className="message-time">
                        {formatTime(message.createdAt)}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form className="message-input-area" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="message-input"
                />
                <button type="submit" className="send-button" disabled={!newMessage.trim()}>
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="no-conversation-selected">
              <div className="placeholder-icon">💬</div>
              <h3>Select a conversation</h3>
              <p>Choose a conversation from the sidebar to start chatting</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Chat
