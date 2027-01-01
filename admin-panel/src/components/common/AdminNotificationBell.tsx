import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  Layers,
  Pill,
} from 'lucide-react';
import {
  formatEnquiryLabel,
  useRealtimeNotifications,
} from '../../context/RealtimeNotificationsContext';

const formatTimeAgo = (iso: string): string => {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
};

export const AdminNotificationBell: React.FC = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; right: number }>({ top: 70, right: 16 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const {
    notifications,
    unreadCount,
    isRead,
    markAsSeen,
    markAllRead,
  } = useRealtimeNotifications();

  const updateDropdownPosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setDropdownPos({
      top: rect.bottom + 10,
      right: Math.max(12, window.innerWidth - rect.right),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updateDropdownPosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('resize', updateDropdownPosition);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [open, updateDropdownPosition]);

  const handleItemClick = (enquiryId: string, enquiryCategory: 'PRODUCT' | 'FRANCHISE' | 'CAREER') => {
    markAsSeen(enquiryId);
    setOpen(false);
    navigate(
      enquiryCategory === 'CAREER'
        ? '/admin/career-enquiries?status=NEW'
        : enquiryCategory === 'FRANCHISE'
          ? '/admin/stockist-enquiries?status=NEW'
          : '/admin/enquiries?status=NEW'
    );
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        className="header-notif-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={open}
        title="Notifications"
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '9px',
          border: open ? '1.5px solid #7C3AED' : '1.5px solid #E2E8F0',
          background: open ? '#F5F3FF' : '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: open ? '#6D28D9' : '#64748B',
          cursor: 'pointer',
          position: 'relative',
          padding: 0,
          transition: 'all 0.15s ease',
        }}
      >
        <Bell size={17} />

        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-5px',
              right: '-5px',
              minWidth: '17px',
              height: '17px',
              padding: '0 4px',
              borderRadius: '999px',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: '10px',
              fontWeight: 800,
              lineHeight: '17px',
              textAlign: 'center',
              boxShadow: '0 0 0 2px #FFFFFF',
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              className="zp-admin-notif-backdrop"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div
              ref={dropdownRef}
              className="zp-admin-notif-sheet"
              style={{
                top: `${dropdownPos.top}px`,
                right: `${dropdownPos.right}px`,
              }}
            >
              <div className="zp-admin-notif-handle" aria-hidden="true" />

              {/* Simple Clean Header */}
              <div
                style={{
                  padding: '13px 16px',
                  borderBottom: '1px solid #F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '1px 8px',
                        borderRadius: '999px',
                        background: '#F5F3FF',
                        color: '#6D28D9',
                      }}
                    >
                      {unreadCount} new
                    </span>
                  )}
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#6D28D9',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                      padding: '4px 6px',
                      borderRadius: '6px',
                    }}
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                )}
              </div>

              {/* Clean Notification Items */}
              <div className="zp-admin-notif-list">
                {notifications.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center', color: '#64748B', fontSize: '12.5px' }}>
                    No new notifications.
                  </div>
                ) : (
                  notifications.map((item) => {
                    const alreadyRead = isRead(item.enquiryId);
                    const isCareer =
                      item.enquiryCategory === 'CAREER' || item.enquiryType === 'CAREER';
                    const isFranchise =
                      item.enquiryCategory === 'FRANCHISE' || item.enquiryType === 'FRANCHISE';
                    const isBulk =
                      item.enquiryType === 'BULK_PRODUCT' || item.enquiryType === 'BULK';
                    const iconBg = isCareer
                      ? '#FFFBEB'
                      : isFranchise
                        ? '#F5F3FF'
                        : isBulk
                          ? '#EFF6FF'
                          : '#ECFDF5';
                    const iconColor = isCareer
                      ? '#D97706'
                      : isFranchise
                        ? '#6D28D9'
                        : isBulk
                          ? '#1D4ED8'
                          : '#059669';
                    const enquiryForText = item.productName
                      ? `${formatEnquiryLabel(item)} • ${item.productName}`
                      : formatEnquiryLabel(item);

                    return (
                      <button
                        key={item.enquiryId}
                        type="button"
                        onClick={() => handleItemClick(item.enquiryId, item.enquiryCategory)}
                        style={{
                          width: '100%',
                          border: 'none',
                          borderBottom: '1px solid #F1F5F9',
                          background: alreadyRead ? '#FFFFFF' : '#FAF5FF',
                          padding: '12px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '11px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'background 0.15s ease',
                        }}
                      >
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: iconBg,
                            color: iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            opacity: alreadyRead ? 0.65 : 1,
                          }}
                        >
                          {isCareer ? (
                            <Briefcase size={16} />
                          ) : isFranchise ? (
                            <Building2 size={16} />
                          ) : isBulk ? (
                            <Layers size={16} />
                          ) : (
                            <Pill size={16} />
                          )}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                            }}
                          >
                            <span
                              style={{
                                fontSize: '13px',
                                fontWeight: alreadyRead ? 600 : 700,
                                color: alreadyRead ? '#475569' : '#0F172A',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.senderName}
                            </span>

                            <span
                              style={{
                                fontSize: '11px',
                                color: alreadyRead ? '#94A3B8' : '#6D28D9',
                                fontWeight: alreadyRead ? 500 : 700,
                                flexShrink: 0,
                              }}
                            >
                              {formatTimeAgo(item.createdAt)}
                            </span>
                          </div>

                          <div
                            style={{
                              fontSize: '11.5px',
                              fontWeight: 500,
                              color: alreadyRead ? '#94A3B8' : '#64748B',
                              marginTop: '2px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {enquiryForText}
                          </div>
                        </div>

                        {!alreadyRead && (
                          <span
                            title="Unread"
                            style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              backgroundColor: '#7C3AED',
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </div>

              {/* Clean Footer Link */}
              <div style={{ padding: '10px 16px', background: '#FAFAFC', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/admin/enquiries?status=NEW');
                  }}
                  style={{
                    width: '100%',
                    border: 'none',
                    background: 'transparent',
                    color: '#6D28D9',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    padding: '4px 0',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <span>View all enquiries</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
