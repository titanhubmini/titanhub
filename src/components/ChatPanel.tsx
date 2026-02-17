'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles, Minimize2, Wifi, WifiOff } from 'lucide-react';
import { clsx } from 'clsx';
import { gateway, type Message } from '@/lib/gateway';

export function ChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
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
    // Connect to gateway
    gateway.connect();

    // Listen for connection status
    const unsubStatus = gateway.onStatus((connected) => {
      setIsConnected(connected);
      if (connected) {
        // Add system message when connected
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          role: 'system',
          content: 'Connected to OpenClaw Gateway',
          timestamp: new Date()
        }]);
      }
    });

    // Listen for messages from gateway
    const unsubMessages = gateway.onMessage((message) => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        ...message,
        id: Date.now().toString()
      }]);
    });

    // Cleanup
    return () => {
      unsubStatus();
      unsubMessages();
      gateway.disconnect();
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

    // Send to gateway
    const sent = gateway.send(input);
    
    if (!sent) {
      // Fallback if gateway not connected
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'system',
        content: 'Not connected to gateway. Please check connection.',
        timestamp: new Date()
      }]);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "fixed bottom-5 right-5 z-50 p-3 rounded-full shadow-lg transition-all relative",
          isOpen ? "bg-[#1a1a24]" : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
        )}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <>
            <MessageSquare className="w-5 h-5 text-white" />
            {/* Connection indicator */}
            <span className={clsx(
              "absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
              isConnected ? "bg-green-500" : "bg-red-500"
            )}></span>
          </>
        )}
      </button>

      {/* Chat Panel */}
      <div
        className={clsx(
          "fixed bottom-20 right-5 w-96 h-[500px] bg-[#12121a] border border-[#2a2a3a] rounded-2xl shadow-2xl z-40 flex flex-col overflow-hidden transition-all duration-300",
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none",
          isMinimized && "h-14"
        )}
      >
        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Titan</h3>
              <div className="flex items-center gap-1.5">
                {isConnected ? (
                  <>
                    <Wifi className="w-3 h-3 text-green-300" />
                    <span className="text-xs text-white/80">Gateway Connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-3 h-3 text-red-300" />
                    <span className="text-xs text-white/80">Offline</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/10 rounded"
          >
            <Minimize2 className="w-4 h-4 text-white/80" />
          </button>
        </div>

        {/* Messages */}
        {!isMinimized && (
          <>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <Bot className="w-12 h-12 text-[#8888a0] mx-auto mb-2" />
                    <p className="text-sm text-[#8888a0]">
                      {isConnected ? 'Send a message to get started' : 'Connecting to gateway...'}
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
                      "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                      message.role === 'user' 
                        ? "bg-blue-600 text-white"
                        : message.role === 'system'
                        ? "bg-yellow-600/20 text-yellow-300 text-xs"
                        : "bg-[#1a1a24] text-[#f0f0f5]"
                    )}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-[#1a1a24] rounded-2xl px-3 py-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-[#8888a0] rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-[#8888a0] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-[#8888a0] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-[#2a2a3a]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isConnected ? "Message Titan..." : "Connecting..."}
                  disabled={!isConnected}
                  className="flex-1 bg-[#1a1a24] border border-[#2a2a3a] rounded-xl px-3 py-2 text-sm text-white placeholder-[#8888a0] focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  onClick={handleSend}
                  disabled={!isConnected || !input.trim()}
                  className="p-2 bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}