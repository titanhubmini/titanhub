/**
 * OpenClaw Gateway Client
 * Connects TitanHub to the local OpenClaw gateway via WebSocket
 */

const GATEWAY_URL = 'ws://127.0.0.1:18789';
const HTTP_GATEWAY_URL = 'http://127.0.0.1:18789';

// Token from openclaw.json gateway.auth.token
const GATEWAY_TOKEN = '0c9da7f1efd1131bfabd45c82eced65119e30bcfd20ae184';

export interface Message {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface GatewayStatus {
  running: boolean;
  agents: any[];
  sessions: any[];
  stats: {
    tokens: {
      in: number;
      out: number;
    };
    uptime: string;
    model: string;
  };
}

class GatewayClient {
  private ws: WebSocket | null = null;
  private messageCallbacks: ((message: Message) => void)[] = [];
  private statusCallbacks: ((status: boolean) => void)[] = [];
  private pendingRequests: Map<string, { resolve: Function; reject: Function }> = new Map();
  private messageId = 0;
  private connectNonce: string | null = null;
  private isAuthenticated = false;

  connect() {
    if (typeof window === 'undefined') return; // Server-side check
    
    try {
      this.ws = new WebSocket(GATEWAY_URL);
      
      this.ws.onopen = () => {
        console.log('[Gateway] Connected, waiting for challenge...');
      };

      this.ws.onclose = () => {
        console.log('[Gateway] Disconnected');
        this.isAuthenticated = false;
        this.statusCallbacks.forEach(cb => cb(false));
        // Auto-reconnect after 3s
        setTimeout(() => this.connect(), 3000);
      };

      this.ws.onerror = (error) => {
        console.error('[Gateway] Error:', error);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('[Gateway] Received:', JSON.stringify(data).substring(0, 200));
          
          // Handle connect.challenge
          if (data.type === 'event' && data.event === 'connect.challenge') {
            this.connectNonce = data.payload?.nonce || null;
            this.sendConnect();
            return;
          }
          
          // Handle response frames (including auth response)
          if (data.type === 'res' && data.id && this.pendingRequests.has(data.id)) {
            const pending = this.pendingRequests.get(data.id);
            this.pendingRequests.delete(data.id);
            
            if (data.ok) {
              // Check if this was a connect response
              if (data.method === 'connect') {
                this.isAuthenticated = true;
                console.log('[Gateway] Authenticated!');
                this.statusCallbacks.forEach(cb => cb(true));
              }
              pending?.resolve(data.payload);
            } else {
              console.error('[Gateway] Request failed:', data.method, data.error);
              pending?.reject(new Error(data.error?.message || 'Request failed'));
            }
            return;
          }
          
          // Handle incoming messages/events from gateway
          if (data.type === 'event') {
            // Handle message events
            if (data.event === 'message' || data.event === 'message.delta' || data.event === 'message.done') {
              if (data.payload?.content || data.payload?.text) {
                const message: Message = {
                  role: 'assistant',
                  content: data.payload.content || data.payload.text || '',
                  timestamp: new Date(data.payload.timestamp || Date.now())
                };
                this.messageCallbacks.forEach(cb => cb(message));
              }
              return;
            }
            
            // Handle tick events
            if (data.event === 'tick') {
              // Gateway is alive
              return;
            }
          }
          
          // Handle direct message responses
          if (data.type === 'message' || data.content) {
            const message: Message = {
              role: data.role || 'assistant',
              content: data.content || data.message || '',
              timestamp: new Date(data.timestamp || Date.now())
            };
            this.messageCallbacks.forEach(cb => cb(message));
          }
        } catch (e) {
          console.error('[Gateway] Failed to parse message:', e);
        }
      };
    } catch (error) {
      console.error('[Gateway] Connection failed:', error);
    }
  }

  private sendConnect() {
    if (!this.ws || !this.connectNonce) {
      console.error('[Gateway] Cannot connect: missing WebSocket or nonce');
      return;
    }
    
    const id = `req-${++this.messageId}`;
    const connectParams = {
      minProtocol: 3,
      maxProtocol: 3,
      client: {
        id: 'gateway-client',
        displayName: 'TitanHub',
        version: '1.0.0',
        platform: typeof navigator !== 'undefined' ? navigator.platform : 'web',
        mode: 'backend'
      },
      caps: [],
      auth: {
        token: GATEWAY_TOKEN
      },
      role: 'operator',
      scopes: ['operator.admin']
    };
    
    const frame = {
      type: 'req',
      id,
      method: 'connect',
      params: connectParams
    };
    
    console.log('[Gateway] Sending connect:', JSON.stringify(frame).substring(0, 200));
    
    // Set up promise for response
    this.pendingRequests.set(id, {
      resolve: (payload: any) => console.log('[Gateway] Connect resolved:', payload),
      reject: (err: Error) => console.error('[Gateway] Connect rejected:', err)
    });
    
    this.ws.send(JSON.stringify(frame));
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(message: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isAuthenticated) {
      console.warn('[Gateway] Not connected or not authenticated');
      return false;
    }
    
    const id = `req-${++this.messageId}`;
    const frame = {
      type: 'req',
      id,
      method: 'chat.send',
      params: {
        message: {
          role: 'user',
          content: message
        },
        session: 'agent:main:main'
      }
    };
    
    console.log('[Gateway] Sending message:', message.substring(0, 50));
    
    // Set up promise for response
    this.pendingRequests.set(id, {
      resolve: (payload: any) => {
        console.log('[Gateway] Message sent successfully');
        // The actual response comes via events, so we don't need to do anything here
      },
      reject: (err: Error) => console.error('[Gateway] Message send failed:', err)
    });
    
    this.ws.send(JSON.stringify(frame));
    return true;
  }

  onMessage(callback: (message: Message) => void) {
    this.messageCallbacks.push(callback);
    return () => {
      this.messageCallbacks = this.messageCallbacks.filter(cb => cb !== callback);
    };
  }

  onStatus(callback: (connected: boolean) => void) {
    this.statusCallbacks.push(callback);
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter(cb => cb !== callback);
    };
  }

  // HTTP API methods
  async getStatus(): Promise<GatewayStatus> {
    try {
      const response = await fetch(`${HTTP_GATEWAY_URL}/api/status`);
      if (!response.ok) throw new Error('Failed to fetch status');
      return await response.json();
    } catch (error) {
      console.error('[Gateway] Failed to fetch status:', error);
      return {
        running: false,
        agents: [],
        sessions: [],
        stats: {
          tokens: { in: 0, out: 0 },
          uptime: '0s',
          model: 'unknown'
        }
      };
    }
  }

  async listSessions() {
    try {
      const response = await fetch(`${HTTP_GATEWAY_URL}/api/sessions`);
      if (!response.ok) throw new Error('Failed to fetch sessions');
      return await response.json();
    } catch (error) {
      console.error('[Gateway] Failed to fetch sessions:', error);
      return [];
    }
  }

  async listAgents() {
    try {
      const response = await fetch(`${HTTP_GATEWAY_URL}/api/agents`);
      if (!response.ok) throw new Error('Failed to fetch agents');
      return await response.json();
    } catch (error) {
      console.error('[Gateway] Failed to fetch agents:', error);
      return [];
    }
  }
}

// Singleton instance
export const gateway = new GatewayClient();
