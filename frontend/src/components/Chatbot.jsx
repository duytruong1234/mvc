import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useSocket } from '../context/SocketContext.js'
import axios from 'axios'
import { toast } from 'react-toastify'
import zaloAvatar from '../assets/zalo-avatar.png'

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const { socket, isConnected } = useSocket()

  const backendURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

  // Scroll to bottom khi có tin nhắn mới
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const initializeSession = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await axios.post(`${backendURL}/api/chatbot/session`)
      
      if (response.data.success) {
        setSessionId(response.data.sessionId)
        setMessages([{
          sender: 'bot',
          message: response.data.message,
          timestamp: new Date()
        }])
      }
    } catch (error) {
      console.error('Error initializing session:', error)
      toast.error('Không thể kết nối với chatbot')
    } finally {
      setIsLoading(false)
    }
  }, [backendURL])

  // Khởi tạo session khi mở chatbot
  useEffect(() => {
    if (isOpen && !sessionId) {
      initializeSession()
    }
  }, [isOpen, sessionId, initializeSession])

  // Socket listeners
  useEffect(() => {
    if (socket && sessionId) {
      // Join conversation room
      socket.emit('join', `conversation_${sessionId}`)

      // Listen for new messages
      socket.on('new_message', (messageData) => {
        if (messageData.sender === 'bot' || messageData.sender === 'admin') {
          setMessages(prev => [...prev, messageData])
          setIsTyping(false)
        }
      })

      return () => {
        socket.off('new_message')
      }
    }
  }, [socket, sessionId])

  const sendMessage = async (e) => {
    e.preventDefault()
    
    if (!inputMessage.trim() || !sessionId || isLoading) return

    const userMessage = {
      sender: 'user',
      message: inputMessage,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsTyping(true)
    setIsLoading(true)

    try {
      const response = await axios.post(`${backendURL}/api/chatbot/message`, {
        message: inputMessage,
        sessionId,
        customerInfo: {
          // Có thể thêm thông tin user nếu đã đăng nhập
        }
      })

      if (response.data.success) {
        // Luôn add bot reply trực tiếp từ API response
        setMessages(prev => [...prev, {
          sender: 'bot',
          message: response.data.reply,
          timestamp: new Date()
        }])
        
        // Nếu có socket, cũng emit để sync
        if (isConnected && socket) {
          // Bot reply đã được add ở trên, không cần thêm nữa
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Lỗi khi gửi tin nhắn')
      setMessages(prev => [...prev, {
        sender: 'bot',
        message: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau.',
        timestamp: new Date()
      }])
    } finally {
      setIsTyping(false)
      setIsLoading(false)
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex flex-col space-y-4">
        {/* Zalo Button */}
        <div className="relative">
          <button
            onClick={() => window.open('https://zalo.me/0385180172', '_blank')}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 group"
            aria-label="Chat Zalo"
          >
            <img src={zaloAvatar} alt="Zalo Icon" className="w-6 h-6 rounded-full" />
          </button>
          <div className="absolute right-full mr-3 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white text-sm px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
            Chat Zalo
          </div>
        </div>

        {/* Chatbot Button */}
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110"
          aria-label="Mở chatbot"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white rounded-lg shadow-2xl w-80 h-96 flex flex-col">
        {/* Header */}
        <div className="bg-blue-500 text-white p-4 rounded-t-lg flex justify-between items-center">
          <div>
            <h3 className="font-semibold">Hỗ trợ khách hàng</h3>
            <p className="text-xs opacity-90">
              {isConnected ? '🟢 Đang kết nối' : '🔴 Mất kết nối'}
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-gray-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading && messages.length === 0 ? (
            <div className="text-center text-gray-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-2">Đang kết nối...</p>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} items-start space-x-2`}
                >
                  {msg.sender !== 'user' && (
                    <img
                      src={zaloAvatar}
                      alt="Bot Avatar"
                      className="w-8 h-8 rounded-full flex-shrink-0"
                    />
                  )}
                  <div
                    className={`max-w-xs p-3 rounded-lg ${
                      msg.sender === 'user'
                        ? 'bg-blue-500 text-white'
                        : msg.sender === 'admin'
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                    <p className={`text-xs mt-1 ${
                      msg.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {formatTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-800 max-w-xs p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="p-4 border-t">
          <div className="flex space-x-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Nhập tin nhắn..."
              className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Chatbot
