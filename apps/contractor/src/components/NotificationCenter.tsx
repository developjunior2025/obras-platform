import React, { useState, useEffect } from 'react';

interface Notification {
  id: number;
  title: string;
  body: string;
  read: boolean;
  sent_at: string;
}

interface NotificationCenterProps {
  userId: number;
  apiBaseUrl: string;
}

export const NotificationCenter = ({ userId, apiBaseUrl }: NotificationCenterProps) => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${apiBaseUrl}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: number) => {
    const token = localStorage.getItem('access_token');
    await fetch(`${apiBaseUrl}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open]);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* Bell button */}
      <button
        id="notification-bell"
        onClick={() => setOpen((o) => !o)}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          padding: 8,
          fontSize: 20,
        }}
        aria-label="Notificaciones"
      >
        🔔
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              background: '#ff4d4f',
              color: '#fff',
              borderRadius: '50%',
              fontSize: 11,
              minWidth: 18,
              height: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div
          id="notification-panel"
          style={{
            position: 'absolute',
            right: 0,
            top: 40,
            width: 340,
            maxHeight: 480,
            overflowY: 'auto',
            background: '#fff',
            border: '1px solid #e8e8e8',
            borderRadius: 8,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            zIndex: 999,
          }}
        >
          <div style={{ padding: '12px 16px', fontWeight: 600, borderBottom: '1px solid #f0f0f0' }}>
            Notificaciones
          </div>

          {loading && (
            <div style={{ padding: 16, textAlign: 'center', color: '#999' }}>Cargando...</div>
          )}

          {!loading && notifications.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', color: '#999' }}>
              Sin notificaciones
            </div>
          )}

          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markAsRead(n.id)}
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid #f5f5f5',
                background: n.read ? '#fff' : '#e6f4ff',
                cursor: n.read ? 'default' : 'pointer',
                transition: 'background 0.2s',
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 13 }}>{n.title}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{n.body}</div>
              <div style={{ fontSize: 11, color: '#aaa', marginTop: 4 }}>
                {new Date(n.sent_at).toLocaleString('es-AR')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
