import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Pusher from 'pusher-js';
import { useQueryClient } from '@tanstack/react-query';
import { API_BASE } from '../api/apiClient';
import {
  enquiryService,
  type IRealtimeNotificationItem,
} from '../api/enquiryService';
import { useAuth } from './AuthContext';
import { useAppSelector } from '../store';
import { selectEffectivePermissions } from '../store/slices/authSlice';

const ADMIN_ENQUIRIES_CHANNEL = 'private-admin-enquiries';
const ACKNOWLEDGED_STORAGE_KEY = 'zeal_admin_ack_notif_ids';
const SOUND_STORAGE_KEY = 'zeal_admin_notif_sound';
const ENQUIRY_PERMISSIONS = [
  'product_enquiry:view',
  'stockist_enquiry:view',
  'sales_enquiry:view',
  'franchise_enquiry:view',
  'application:view',
  'job:view',
];

export interface ILiveEnquiryToast extends IRealtimeNotificationItem {
  toastKey: string;
}

interface RealtimeNotificationsContextValue {
  notifications: IRealtimeNotificationItem[];
  unreadCount: number;
  liveToasts: ILiveEnquiryToast[];
  isRealtimeConnected: boolean;
  isRealtimeEnabledOnServer: boolean;
  soundEnabled: boolean;
  desktopPermission: NotificationPermission | 'unsupported';
  toggleSound: () => void;
  requestDesktopPermission: () => Promise<void>;
  dismissToast: (toastKey: string) => void;
  markAsSeen: (enquiryId: string) => void;
  markAllRead: () => void;
  isRead: (enquiryId: string) => boolean;
  refreshNotifications: () => Promise<void>;
  sendTestNotification: () => void;
}

const RealtimeNotificationsContext = createContext<RealtimeNotificationsContextValue | undefined>(undefined);

const readStoredAckIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(ACKNOWLEDGED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
};

const writeStoredAckIds = (ids: Set<string>) => {
  try {
    localStorage.setItem(ACKNOWLEDGED_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-150)));
  } catch {
    // ignore storage errors
  }
};

const playNotificationChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const playNote = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startOffset);
      osc.stop(ctx.currentTime + startOffset + duration);
    };

    playNote(880, 0, 0.16);
    playNote(1174.66, 0.12, 0.24);
    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 600);
  } catch {
    // audio may be blocked before user gesture
  }
};

export const formatEnquiryLabel = (item: Pick<IRealtimeNotificationItem, 'enquiryCategory' | 'enquiryType'>): string => {
  const type = String(item.enquiryType || '').toUpperCase();
  if (item.enquiryCategory === 'CAREER' || type === 'CAREER') {
    return 'Career Application';
  }
  if (item.enquiryCategory === 'FRANCHISE' || type === 'FRANCHISE') {
    return 'Stockist Enquiry';
  }
  if (type === 'BULK_PRODUCT' || type === 'BULK') {
    return 'Bulk Order Enquiry';
  }
  if (type === 'THIRD_PARTY') {
    return 'Third-Party Enquiry';
  }
  if (type === 'SINGLE_PRODUCT' || type === 'PRODUCT' || type === 'SINGLE') {
    return 'Product Enquiry';
  }
  return 'General Website Enquiry';
};

export const RealtimeNotificationsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isAuthReady } = useAuth();
  const effectivePermissions = useAppSelector(selectEffectivePermissions);
  const queryClient = useQueryClient();

  const canViewEnquiries = useMemo(() => {
    if (!isAuthenticated) return false;
    if (effectivePermissions.includes('*')) return true;
    return ENQUIRY_PERMISSIONS.some((p) => effectivePermissions.includes(p));
  }, [isAuthenticated, effectivePermissions]);

  const [notifications, setNotifications] = useState<IRealtimeNotificationItem[]>([]);
  const [serverUnreadCount, setServerUnreadCount] = useState(0);
  const [ackIds, setAckIds] = useState<Set<string>>(() => readStoredAckIds());
  const [liveToasts, setLiveToasts] = useState<ILiveEnquiryToast[]>([]);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  const [isRealtimeEnabledOnServer, setIsRealtimeEnabledOnServer] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY);
      return saved !== 'false';
    } catch {
      return true;
    }
  });
  const [desktopPermission, setDesktopPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return window.Notification.permission;
  });

  const knownIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const dismissToast = useCallback((toastKey: string) => {
    setLiveToasts((prev) => prev.filter((t) => t.toastKey !== toastKey));
  }, []);

  const triggerIncomingAlert = useCallback(
    (item: IRealtimeNotificationItem) => {
      const id = String(item.enquiryId || '');
      if (!id || knownIdsRef.current.has(id)) return;
      knownIdsRef.current.add(id);

      setNotifications((prev) => [item, ...prev.filter((n) => n.enquiryId !== id)].slice(0, 20));
      setServerUnreadCount((prev) => prev + 1);

      const toastKey = `${id}-${Date.now()}`;
      setLiveToasts((prev) => [{ ...item, toastKey }, ...prev].slice(0, 3));

      setTimeout(() => {
        setLiveToasts((prev) => prev.filter((t) => t.toastKey !== toastKey));
      }, 7500);

      if (soundEnabledRef.current) {
        playNotificationChime();
      }

      if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted' && document.hidden) {
        try {
          const title = `${formatEnquiryLabel(item)} • Zeal Pharma`;
          const body = `${item.senderName}${item.city ? ` (${item.city})` : ''}${item.productName ? ` — ${item.productName}` : ''}`;
          const n = new window.Notification(title, { body });
          n.onclick = () => {
            window.focus();
            n.close();
          };
        } catch {
          // ignore desktop notification block
        }
      }

      void queryClient.invalidateQueries({ queryKey: ['enquiries'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    [queryClient]
  );

  const refreshNotifications = useCallback(async () => {
    if (!canViewEnquiries) return;
    try {
      const res = await enquiryService.adminGetRecentNotifications(15);
      const list = Array.isArray(res?.notifications) ? res.notifications : [];
      setServerUnreadCount(Number(res?.unreadCount) || list.length);
      setIsRealtimeEnabledOnServer(Boolean(res?.realtimeEnabled));

      if (!initializedRef.current) {
        list.forEach((item) => knownIdsRef.current.add(item.enquiryId));
        setNotifications(list);
        initializedRef.current = true;
        return;
      }

      const newlyArrived = list.filter((item) => item.enquiryId && !knownIdsRef.current.has(item.enquiryId));
      setNotifications(list);
      if (newlyArrived.length > 0) {
        // Trigger toast for the newest item when syncing fallback
        newlyArrived.slice(0, 2).reverse().forEach((item) => triggerIncomingAlert(item));
      }
    } catch {
      // non-fatal background sync error
    }
  }, [canViewEnquiries, triggerIncomingAlert]);

  useEffect(() => {
    if (!isAuthReady || !canViewEnquiries) {
      setNotifications([]);
      setServerUnreadCount(0);
      setIsRealtimeConnected(false);
      initializedRef.current = false;
      knownIdsRef.current.clear();
      return;
    }

    void refreshNotifications();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isAuthReady, canViewEnquiries, refreshNotifications]);

  // Connect encrypted Private Pusher Channel when client & server keys are configured
  useEffect(() => {
    const pusherKey = (import.meta.env.VITE_PUSHER_KEY || '').trim();
    const pusherCluster = (import.meta.env.VITE_PUSHER_CLUSTER || 'ap2').trim();

    if (!isAuthReady || !canViewEnquiries || !pusherKey || !isRealtimeEnabledOnServer) {
      setIsRealtimeConnected(false);
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
      forceTLS: true,
      channelAuthorization: {
        customHandler: async ({ socketId, channelName }, callback) => {
          try {
            const token =
              localStorage.getItem('zeal_admin_token') ||
              localStorage.getItem('zeal_token');
            if (!token) {
              callback(new Error('Admin session expired'), null);
              return;
            }
            const response = await fetch(`${API_BASE}/enquiries/realtime/auth`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                socket_id: socketId,
                channel_name: channelName,
              }),
            });
            const data = await response.json().catch(() => null);
            if (!response.ok || !data?.auth) {
              callback(new Error(data?.message || 'Channel auth denied'), null);
              return;
            }
            callback(null, data);
          } catch (err) {
            callback(err instanceof Error ? err : new Error('Realtime auth network error'), null);
          }
        },
      },
    });

    const channel = pusher.subscribe(ADMIN_ENQUIRIES_CHANNEL);

    channel.bind('pusher:subscription_succeeded', () => {
      setIsRealtimeConnected(true);
    });

    channel.bind('pusher:subscription_error', () => {
      setIsRealtimeConnected(false);
    });

    const onEnquiryPush = (payload: IRealtimeNotificationItem) => {
      triggerIncomingAlert(payload);
    };

    channel.bind('enquiry:new', onEnquiryPush);
    channel.bind('enquiry:confirmed', onEnquiryPush);

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(ADMIN_ENQUIRIES_CHANNEL);
      pusher.disconnect();
      setIsRealtimeConnected(false);
    };
  }, [isAuthReady, canViewEnquiries, isRealtimeEnabledOnServer, triggerIncomingAlert]);

  // Safe background fallback sync when Pusher is not active (every 20s only while tab is visible)
  useEffect(() => {
    if (!isAuthReady || !canViewEnquiries || isRealtimeConnected) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications();
      }
    }, 20000);
    return () => window.clearInterval(timer);
  }, [isAuthReady, canViewEnquiries, isRealtimeConnected, refreshNotifications]);

  const markAsSeen = useCallback((enquiryId: string) => {
    setAckIds((prev) => {
      if (prev.has(enquiryId)) return prev;
      const next = new Set(prev);
      next.add(enquiryId);
      writeStoredAckIds(next);
      return next;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setAckIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((n) => next.add(n.enquiryId));
      writeStoredAckIds(next);
      return next;
    });
  }, [notifications]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) playNotificationChime();
      return next;
    });
  }, []);

  const requestDesktopPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const perm = await window.Notification.requestPermission();
      setDesktopPermission(perm);
    } catch {
      // ignore
    }
  }, []);

  const sendTestNotification = useCallback(() => {
    const sampleId = `test-preview-${Date.now()}`;
    const sample: IRealtimeNotificationItem = {
      enquiryId: sampleId,
      enquiryCategory: 'FRANCHISE',
      enquiryType: 'FRANCHISE',
      senderName: 'Test Pharmacy & Medical Store',
      city: 'Surat',
      state: 'Gujarat',
      productName: 'Stockist Territory Enquiry (Test)',
      source: 'TEST_PREVIEW',
      createdAt: new Date().toISOString(),
    };
    triggerIncomingAlert(sample);
  }, [triggerIncomingAlert]);

  const isRead = useCallback((enquiryId: string) => ackIds.has(enquiryId), [ackIds]);

  const unreadCount = useMemo(() => {
    const ackInCurrentList = notifications.filter((n) => ackIds.has(n.enquiryId)).length;
    if (notifications.length > 0 && ackInCurrentList >= notifications.length) return 0;
    return Math.max(0, serverUnreadCount - ackInCurrentList);
  }, [notifications, ackIds, serverUnreadCount]);

  const value = useMemo<RealtimeNotificationsContextValue>(
    () => ({
      notifications,
      unreadCount,
      liveToasts,
      isRealtimeConnected,
      isRealtimeEnabledOnServer,
      soundEnabled,
      desktopPermission,
      toggleSound,
      requestDesktopPermission,
      dismissToast,
      markAsSeen,
      markAllRead,
      isRead,
      refreshNotifications,
      sendTestNotification,
    }),
    [
      notifications,
      unreadCount,
      liveToasts,
      isRealtimeConnected,
      isRealtimeEnabledOnServer,
      soundEnabled,
      desktopPermission,
      toggleSound,
      requestDesktopPermission,
      dismissToast,
      markAsSeen,
      markAllRead,
      isRead,
      refreshNotifications,
      sendTestNotification,
    ]
  );

  return (
    <RealtimeNotificationsContext.Provider value={value}>
      {children}
    </RealtimeNotificationsContext.Provider>
  );
};

export const useRealtimeNotifications = () => {
  const ctx = useContext(RealtimeNotificationsContext);
  if (!ctx) {
    throw new Error('useRealtimeNotifications must be used within RealtimeNotificationsProvider');
  }
  return ctx;
};
