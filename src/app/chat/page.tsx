'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, Wifi, WifiOff, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { gateway, type Message } from '@/lib/gateway';

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Connect to gateway on mount
  useEffect(() => {
    gateway.connect();

    const unsubStatus = gateway.onStatus((connected) => {
      setIsConnected(connected);
      if (connected && messages.length === 0) {
        setMessages([{
          id: '1',
          role: 'assistant',
          content: 'Hey Spencer! I\'m Titan, connected and ready to help. What do you need?',
          timestamp: new Date()
        }]);
      }
    });

    const unsubMessages = gateway.onMessage((message) => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        ...message,
        id: Date.now().toString()
      }]);
    });

    return () => {
      unsubStatus();
      unsubMessages();
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const sent = gateway.send(input);
    
    if (!sent) {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: 'Not connected to gateway. Trying to reconnect...',
        timestamp: new Date()
      }]);
      gateway.connect();
    }
  };

  return (
    <div className="h-screen flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white flex items-center gap-2">
              Chat with Titan
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </h1>
            <div className="flex items-center gap-2 mt-0.5">
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-green-400">Connected to Gateway</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-red-400">Connecting...</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 bg-[#12121a] border border-[#2a2a3a] rounded-2xl overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-center">
              <div>
                <Bot className="w-16 h-16 text-[#8888a0] mx-auto mb-3" />
                <p className="text-lg text-white mb-1">Start a conversation</p>
                <p className="text-sm text-[#8888a0]">
                  {isConnected ? 'Type a message below to get started' : 'Connecting to gateway...'}
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={clsx(
                "flex",
                message.role === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div
                className={clsx(
                  "max-w-[70%] rounded-2xl px-4 py-3",
                  message.role === 'user' 
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                    : message.role === 'system'
                    ? "bg-yellow-600/20 border border-yellow-600/30 text-yellow-300 text-sm"
                    : "bg-[#1a1a24] border border-[#2a2a3a] text-[#f0f0f5]"
                )}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p className="text-xs opacity-60 mt-1">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-[#1a1a24] border border-[#2a2a3a] rounded-2xl px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 bg-[#8888a0] rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-[#8888a0] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2.5 h-2.5 bg-[#8888a0] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-[#2a2a3a] bg-[#12121a]">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isConnected ? "Type your message..." : "Connecting to gateway..."}
              disabled={!isConnected}
              className="flex-1 bg-[#1a1a24] border border-[#2a2a3a] rounded-xl px-4 py-3 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <button
              onClick={handleSend}
              disabled={!isConnected || !input.trim()}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}