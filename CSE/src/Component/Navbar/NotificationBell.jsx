import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, BellOff, CheckCircle2, XCircle } from 'lucide-react';
import { handleApiAction } from '../../Utils/ApiHandler';

const NotificationBell = ({ userId }) => {
  const { t, i18n } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;

    const fetchNotifications = async () => {
      try {
        const allNotifs = await handleApiAction({
          action: 'GET',
          target: 'notifications',
        });

        const list = Array.isArray(allNotifs) ? allNotifs : [];
        const userNotifs = list
          .filter(
            (n) =>
              String(n.userId) === String(userId) ||
              String(n.recipientId) === String(userId)
          )
          .reverse();

        setNotifications(userNotifs);
      } catch (err) {
        console.error('Failed to fetch notifications:', err);
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = async (notif) => {
    const notifId = notif.id || notif._id;
    if (!notif.isRead && notifId) {
      try {
        await handleApiAction({
          action: 'EDIT',
          target: 'notifications',
          payload: { id: notifId, isRead: true },
        });
        setNotifications((prev) =>
          prev.map((n) =>
            (n.id || n._id) === notifId ? { ...n, isRead: true } : n
          )
        );
      } catch (err) {
        console.error(err);
      }
    }
    setIsNotifOpen(false);
    if (notif.orderId) {
      navigate(`/receipt/${notif.orderId}`);
    } else {
      navigate('/dashboard');
    }
  };

  const handleMarkAllRead = async () => {
    const unreadList = notifications.filter((n) => !n.isRead);
    try {
      await Promise.all(
        unreadList.map((n) =>
          handleApiAction({
            action: 'EDIT',
            target: 'notifications',
            payload: { id: n.id || n._id, isRead: true },
          })
        )
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const dateLocale = i18n.language?.startsWith('bn') ? 'bn-BD' : 'en-US';

  return (
    <div className="relative" ref={notifRef}>
      <button
        type="button"
        onClick={() => setIsNotifOpen((prev) => !prev)}
        aria-label={t('notifications.ariaLabel')}
        className={`relative p-2 rounded-full backdrop-blur-md border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer shadow-sm ${
          isNotifOpen
            ? 'bg-white/25 border-white/40 text-white'
            : 'bg-white/15 hover:bg-white/25 border-white/20 text-white'
        }`}
      >
        <Bell className="w-4 h-4 text-white" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-gradient-to-r from-rose-500 to-amber-500 rounded-full shadow-md ring-2 ring-[#2a194d]">
            {unreadCount}
          </span>
        )}
      </button>

      {isNotifOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#231640]/90 backdrop-blur-2xl backdrop-saturate-150 border border-white/20 rounded-2xl shadow-[0_16px_40px_rgba(12,6,28,0.5),inset_0_1px_0_rgba(255,255,255,0.18)] overflow-hidden z-50">
          <div className="px-4 py-3 bg-white/[0.06] border-b border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-300" />
              <span className="text-sm font-semibold text-white">
                {t('notifications.header', { count: unreadCount })}
              </span>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-white transition cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{t('notifications.markAllRead')}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-white/10">
            {notifications.length === 0 ? (
              <div className="py-8 px-6 text-center space-y-2">
                <div className="w-9 h-9 rounded-full bg-white/10 text-white/60 flex items-center justify-center mx-auto">
                  <BellOff className="w-4 h-4" />
                </div>
                <p className="text-xs text-white/70">
                  {t('notifications.empty')}
                </p>
              </div>
            ) : (
              notifications.map((notif) => {
                const notifKey = notif.id || notif._id;
                return (
                  <div
                    key={notifKey}
                    onClick={() => handleNotificationClick(notif)}
                    className={`p-3.5 cursor-pointer transition-colors hover:bg-white/15 ${
                      !notif.isRead ? 'bg-white/[0.08]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {notif.type === 'listing_approved' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                        {notif.type === 'listing_rejected' && (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <p className="text-xs font-semibold text-white">
                          {notif.title}
                        </p>
                      </div>
                      {!notif.isRead && (
                        <span className="w-2 h-2 mt-1 rounded-full bg-amber-300 shrink-0 shadow-[0_0_8px_rgba(252,211,77,0.8)]" />
                      )}
                    </div>
                    <p className="text-xs text-white/80 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <p className="text-[10px] text-white/50 mt-1.5">
                      {notif.createdAt
                        ? new Date(notif.createdAt).toLocaleString(dateLocale)
                        : ''}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;