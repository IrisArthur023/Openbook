import { SyncPayload, Task, BusinessDocument } from '../types';

type SyncListener = (payload: SyncPayload) => void;

class RealtimeSyncManager {
  private eventSource: EventSource | null = null;
  private channel: BroadcastChannel | null = null;
  private listeners: Set<SyncListener> = new Set();
  private clientId: string = `client_${Math.random().toString(36).substring(2, 9)}`;
  private isConnected: boolean = false;
  private statusListeners: Set<(connected: boolean, activeDevices: number) => void> = new Set();
  private activeDevices: number = 1;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      this.channel = new BroadcastChannel('claude_workspace_sync');
      this.channel.onmessage = (event) => {
        if (event.data && event.data.senderId !== this.clientId) {
          this.notifyListeners(event.data);
        }
      };
    }
  }

  getClientId() {
    return this.clientId;
  }

  connect() {
    if (typeof window === 'undefined') return;
    if (this.eventSource) {
      this.eventSource.close();
    }

    try {
      this.eventSource = new EventSource('/api/sync/stream');

      this.eventSource.onopen = () => {
        this.isConnected = true;
        this.notifyStatus(true, this.activeDevices);
      };

      this.eventSource.onmessage = (event) => {
        try {
          const payload: SyncPayload = JSON.parse(event.data);
          if (payload.action === 'BATCH_SYNC' && payload.data?.activeDevicesCount) {
            this.activeDevices = payload.data.activeDevicesCount;
            this.notifyStatus(true, this.activeDevices);
          }
          if (payload.senderId !== this.clientId) {
            this.notifyListeners(payload);
          }
        } catch (e) {
          console.error('SSE JSON parse error:', e);
        }
      };

      this.eventSource.onerror = () => {
        this.isConnected = false;
        this.notifyStatus(false, this.activeDevices);
      };
    } catch (err) {
      console.warn('Failed to start EventSource:', err);
    }
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.isConnected = false;
    this.notifyStatus(false, 1);
  }

  subscribe(listener: SyncListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  subscribeStatus(listener: (connected: boolean, activeDevices: number) => void) {
    this.statusListeners.add(listener);
    listener(this.isConnected, this.activeDevices);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private notifyListeners(payload: SyncPayload) {
    for (const listener of this.listeners) {
      try {
        listener(payload);
      } catch (err) {
        console.error('Error in sync listener:', err);
      }
    }
  }

  private notifyStatus(connected: boolean, activeDevices: number) {
    for (const listener of this.statusListeners) {
      try {
        listener(connected, activeDevices);
      } catch (err) {
        console.error('Error in status listener:', err);
      }
    }
  }

  async broadcastAction(action: SyncPayload['action'], data: any) {
    const payload: SyncPayload = {
      action,
      data,
      senderId: this.clientId,
      timestamp: Date.now(),
    };

    // 1. Broadcast locally immediately to all sibling tabs
    if (this.channel) {
      this.channel.postMessage(payload);
    }

    // 2. Persist to server backend and broadcast to remote SSE clients
    try {
      const res = await fetch('/api/sync/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        console.warn('Server sync action error:', await res.text());
      }
    } catch (e) {
      console.warn('Network error broadcasting sync action:', e);
    }
  }

  async fetchFullState(): Promise<{
    tasks: Task[];
    documents: BusinessDocument[];
    activeDevicesCount: number;
    activityLog: any[];
  }> {
    try {
      const res = await fetch('/api/sync/state');
      if (!res.ok) throw new Error('Failed to fetch state');
      return await res.json();
    } catch (e) {
      console.warn('Error fetching server state:', e);
      return {
        tasks: [],
        documents: [],
        activeDevicesCount: 1,
        activityLog: [],
      };
    }
  }
}

export const syncManager = new RealtimeSyncManager();
