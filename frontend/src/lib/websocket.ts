const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

let socket: any = null;

export async function connectWebSocket(token: string): Promise<any> {
  if (socket?.connected) return socket;

  try {
    const { io } = await import('socket.io-client');
    socket = io(`${WS_URL}/notifications`, {
      query: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected');
    });

    socket.on('connect_error', (err: any) => {
      console.error('WebSocket connection error:', err.message);
    });

    return socket;
  } catch {
    console.warn('WebSocket not available, using polling fallback');
    return null;
  }
}

export function disconnectWebSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): any {
  return socket;
}
