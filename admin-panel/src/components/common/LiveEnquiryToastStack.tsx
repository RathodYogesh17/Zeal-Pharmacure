import React from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Building2, Layers, Pill, X } from 'lucide-react';
import {
  formatEnquiryLabel,
  useRealtimeNotifications,
} from '../../context/RealtimeNotificationsContext';

export const LiveEnquiryToastStack: React.FC = () => {
  const navigate = useNavigate();
  const { liveToasts, dismissToast, markAsSeen } = useRealtimeNotifications();

  if (liveToasts.length === 0 || typeof document === 'undefined') return null;

  return createPortal(
    <div className="zp-admin-live-toast-stack">
      {liveToasts.map((toast) => {
        const isCareer = toast.enquiryCategory === 'CAREER' || toast.enquiryType === 'CAREER';
        const isFranchise = toast.enquiryCategory === 'FRANCHISE' || toast.enquiryType === 'FRANCHISE';
        const isBulk = toast.enquiryType === 'BULK_PRODUCT' || toast.enquiryType === 'BULK';
        const accent = isCareer ? '#D97706' : isFranchise ? '#7C3AED' : isBulk ? '#1D4ED8' : '#059669';
        const iconBg = isCareer ? '#FFFBEB' : isFranchise ? '#F5F3FF' : isBulk ? '#EFF6FF' : '#ECFDF5';
        const subtitle = toast.productName
          ? `${formatEnquiryLabel(toast)} • ${toast.productName}`
          : formatEnquiryLabel(toast);

        const handleOpen = () => {
          markAsSeen(toast.enquiryId);
          dismissToast(toast.toastKey);
          navigate(
            isCareer
              ? '/admin/career-enquiries?status=NEW'
              : isFranchise
                ? '/admin/stockist-enquiries?status=NEW'
                : '/admin/enquiries?status=NEW'
          );
        };

        return (
          <div
            key={toast.toastKey}
            onClick={handleOpen}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleOpen();
            }}
            className="zp-admin-live-toast-card"
            style={{
              borderLeft: `4px solid ${accent}`,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '11px',
            }}
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: iconBg,
                color: accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isCareer ? (
                <Briefcase size={17} />
              ) : isFranchise ? (
                <Building2 size={17} />
              ) : isBulk ? (
                <Layers size={17} />
              ) : (
                <Pill size={17} />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {toast.senderName}
                </span>
                <span style={{ fontSize: '10.5px', fontWeight: 700, color: accent, flexShrink: 0 }}>
                  Just now
                </span>
              </div>

              <div
                style={{
                  fontSize: '11.5px',
                  color: '#64748B',
                  marginTop: '2px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {subtitle}
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismissToast(toast.toastKey);
              }}
              aria-label="Close notification"
              style={{
                border: 'none',
                background: '#F1F5F9',
                color: '#64748B',
                width: '24px',
                height: '24px',
                borderRadius: '7px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>,
    document.body
  );
};
