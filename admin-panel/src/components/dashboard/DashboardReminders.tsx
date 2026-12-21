import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, FileText, Briefcase, ChevronRight } from 'lucide-react';
import type { IDashboardStats } from '../../api/dashboardService';

export interface DashboardRemindersProps {
  stats: IDashboardStats;
  canSeeEnquiries: boolean;
  canSeeCareers: boolean;
}

export const DashboardReminders: React.FC<DashboardRemindersProps> = ({
  stats,
  canSeeEnquiries,
  canSeeCareers,
}) => {
  if (!canSeeEnquiries && !canSeeCareers) return null;

  const reminderItems = [
    ...(canSeeEnquiries
      ? [
          {
            key: 'unanswered',
            active: stats.pendingEnquiries > 0,
            icon: <Clock size={17} />,
            badge: stats.pendingEnquiries > 0 ? 'Urgent' : 'All Clear',
            title: `${stats.pendingEnquiries} Unanswered Leads`,
            desc: 'Awaiting initial WhatsApp or phone outreach',
            footerLeft: 'Target: <2 hrs',
            ctaLabel: 'Attend Leads',
            to: '/admin/enquiries',
          },
          {
            key: 'docs',
            active: stats.documentsPendingEnquiries > 0,
            icon: <FileText size={17} />,
            badge: 'Compliance',
            title: `${stats.documentsPendingEnquiries} Franchise / Bulk Docs`,
            desc: 'Awaiting Drug License or GST compliance check',
            footerLeft: 'Stockists & Bulk Check',
            ctaLabel: 'Verify Files',
            to: '/admin/stockist-enquiries',
          },
        ]
      : []),
    ...(canSeeCareers
      ? [
          {
            key: 'resumes',
            active: stats.newApplications > 0,
            icon: <Briefcase size={17} />,
            badge: 'HR Review',
            title: `${stats.newApplications} New Job Applications`,
            desc: 'Unscreened candidate profiles & CVs',
            footerLeft: `${stats.shortlistedApplications} Shortlisted`,
            ctaLabel: 'Review Resumes',
            to: '/admin/careers',
          },
        ]
      : []),
  ];

  return (
    <div
      className="admin-card"
      style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        border: '1.5px solid #E2E8F0',
        padding: '22px 24px',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.03)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#6828DC',
              boxShadow: '0 0 0 4px rgba(104, 40, 220, 0.15)',
              flexShrink: 0,
            }}
          />
          <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
            Urgent Operational Reminders
          </h3>
          <span
            style={{
              background: '#F5F3FF',
              color: '#6828DC',
              border: '1px solid #DDD6FE',
              padding: '2px 8px',
              borderRadius: '6px',
              fontSize: '10.5px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            Action Required
          </span>
        </div>
        <span className="admin-hide-mobile" style={{ fontSize: '12px', color: '#64748B' }}>
          Live departmental reminders for your assigned role
        </span>
      </div>

      <div
        className="admin-mobile-hscroll admin-mobile-hscroll-wide"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: '16px',
        }}
      >
        {reminderItems.map((item) => (
          <div
            key={item.key}
            className="admin-reminder-card"
            style={{
              background: '#FFFFFF',
              border: `1.5px solid ${item.active ? '#DDD6FE' : '#E2E8F0'}`,
              borderRadius: '14px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px',
              transition: 'all 0.2s ease',
              boxShadow: item.active ? '0 2px 8px rgba(104, 40, 220, 0.04)' : 'none',
            }}
          >
            <div>
              {/* Top Bar: Icon on Left, Status Pill on Right */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                <div
                  className="admin-reminder-icon"
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#F5F3FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6828DC',
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </div>
                <span
                  style={{
                    background: item.active ? '#6828DC' : '#F1F5F9',
                    color: item.active ? '#FFFFFF' : '#64748B',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    padding: '3px 9px',
                    borderRadius: '999px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.badge}
                </span>
              </div>

              {/* Clean Full-Width Title & Desc */}
              <div className="admin-reminder-title" style={{ fontSize: '14.5px', fontWeight: 800, color: '#0F172A', lineHeight: 1.25 }}>
                {item.title}
              </div>
              <div className="admin-reminder-desc" style={{ fontSize: '12px', color: '#64748B', marginTop: '4px', lineHeight: 1.4 }}>
                {item.desc}
              </div>
            </div>

            <div
              className="admin-reminder-ftr"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                paddingTop: '10px',
                borderTop: '1px solid #F1F5F9',
              }}
            >
              <span style={{ fontSize: '11px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.footerLeft}
              </span>
              <Link
                to={item.to}
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: '#6828DC',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '3px',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <span>{item.ctaLabel}</span>
                <ChevronRight size={13} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
