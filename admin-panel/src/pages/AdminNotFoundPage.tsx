import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Pill } from 'lucide-react';

export const AdminNotFoundPage: React.FC = () => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 150px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: '440px',
          width: '100%',
          textAlign: 'center',
          padding: '32px 24px',
        }}
      >
        <div
          style={{
            width: '50px',
            height: '50px',
            margin: '0 0 16px',
            borderRadius: '15px',
            background: '#F5F3FF',
            border: '1.5px solid #DDD6FE',
            color: '#6828DC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 24px rgba(104, 40, 220, 0.14)',
          }}
        >
          <Pill size={22} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '2px',
            fontFamily: 'var(--font-heading, "Outfit", sans-serif)',
            fontSize: 'clamp(70px, 10vw, 96px)',
            fontWeight: 900,
            lineHeight: 0.92,
            letterSpacing: '-3px',
            color: '#0F172A',
            marginBottom: '12px',
            userSelect: 'none',
          }}
        >
          <span>4</span>
          <span style={{ color: '#6828DC' }}>0</span>
          <span>4</span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(20px, 2.5vw, 26px)',
            fontWeight: 800,
            color: '#0F172A',
            margin: '0 0 8px',
            lineHeight: 1.25,
          }}
        >
          Page Not Found
        </h1>

        <p
          style={{
            fontSize: '13.5px',
            color: '#64748B',
            lineHeight: 1.55,
            margin: '0 0 24px',
            maxWidth: '340px',
          }}
        >
          The requested admin page does not exist or has been moved.
        </p>

        <Link
          to="/admin"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 24px',
            border: 'none',
            outline: 'none',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #6828DC 0%, #5B21B6 100%)',
            color: '#FFFFFF',
            fontSize: '13.5px',
            fontWeight: 700,
            textDecoration: 'none',
            boxShadow: '0 10px 24px rgba(104, 40, 220, 0.26)',
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};
