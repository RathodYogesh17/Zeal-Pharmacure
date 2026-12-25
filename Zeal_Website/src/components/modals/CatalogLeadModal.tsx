import React, { useState, useRef } from 'react';
import { X, FileDown, CheckCircle2, AlertCircle, ShieldCheck, Loader2 } from 'lucide-react';
import { enquiryService } from '../../api/enquiryService';
import { productService } from '../../api/productService';
import { validateB2BCustomerFields } from '../../utils/pharmaUtils';
import { BodyPortal } from '../common/BodyPortal';

interface CatalogLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CatalogLeadModal: React.FC<CatalogLeadModalProps> = ({ isOpen, onClose }) => {
  const submittingRef = useRef(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const cleanOptionalEmail = email.trim();
    const { errors, sanitized } = validateB2BCustomerFields({
      fullName: name,
      phone,
      email: cleanOptionalEmail || 'catalog@zealpharmacure.com',
      city,
      state: 'Gujarat',
    });

    if (errors.fullName) {
      setErrorMsg(errors.fullName);
      return;
    }
    if (errors.phone) {
      setErrorMsg(errors.phone);
      return;
    }
    if (errors.city) {
      setErrorMsg(errors.city);
      return;
    }
    if (cleanOptionalEmail && errors.email) {
      setErrorMsg(errors.email);
      return;
    }

    submittingRef.current = true;
    setLoading(true);
    setErrorMsg('');

    try {
      await enquiryService.submitProductEnquiry({
        enquiryType: 'GENERAL',
        name: sanitized.effectiveName,
        phone: sanitized.cleanPhone,
        ...(cleanOptionalEmail ? { email: cleanOptionalEmail.toLowerCase() } : {}),
        city: city.trim(),
        state: 'Gujarat',
        message: `Downloaded Complete Product Catalog & Wholesale Price List PDF (City: ${city.trim()})`,
        source: 'CATALOG_DOWNLOAD',
        isConfirmed: true,
      });

      await productService.downloadCatalogPdf();
      setUnlocked(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to unlock catalog PDF. Please try again.');
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <BodyPortal>
      <div
        className="modal-overlay"
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100dvh',
          background: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(5px)',
          WebkitBackdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          padding: '14px',
          overflowY: 'auto',
        }}
      >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          maxWidth: '450px',
          width: '100%',
          border: '1.5px solid #DDD6FE',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
          overflow: 'hidden',
          position: 'relative',
          padding: 'clamp(18px, 4vw, 26px)',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close catalog download popup"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '1px solid #E2E8F0',
            background: '#F8FAFC',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#ECFDF5', color: '#047857', border: '1px solid #A7F3D0', borderRadius: '999px', padding: '4px 10px', fontSize: '11px', fontWeight: 800, marginBottom: '10px' }}>
          <FileDown size={13} />
          <span>Full Product Catalog &amp; MRP List (PDF)</span>
        </div>

        <h3 style={{ margin: '0 0 6px', fontSize: 'clamp(18px, 4vw, 21px)', fontWeight: 900, color: '#0F172A' }}>
          {unlocked ? 'Catalog PDF Ready!' : 'Download Wholesale Price List'}
        </h3>
        <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748B', lineHeight: 1.5 }}>
          {unlocked
            ? 'Your official Zeal Pharmacure formulation directory PDF has started downloading.'
            : 'Enter your name, mobile & city for instant PDF download — no account or password required.'}
        </p>

        {errorMsg && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA', borderRadius: '10px', padding: '10px 12px', fontSize: '12.5px', fontWeight: 600, marginBottom: '12px' }}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {unlocked ? (
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <CheckCircle2 size={26} />
            </div>
            <button
              type="button"
              onClick={() => productService.downloadCatalogPdf()}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', borderRadius: '10px', padding: '11px 16px', marginBottom: '8px' }}
            >
              <FileDown size={15} />
              <span>Download PDF Again</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', borderRadius: '10px', padding: '9px 16px' }}
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '11px' }} noValidate>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter Your Full Name"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Mobile / WhatsApp Number *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Enter 10-digit Mobile Number"
                style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  City / District *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter City"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter Email"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center',
                borderRadius: '10px',
                padding: '11px 16px',
                fontSize: '13.5px',
                fontWeight: 800,
                marginTop: '4px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                border: 'none',
              }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />}
              <span>{loading ? 'Unlocking PDF...' : 'Unlock & Download Catalog PDF'}</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', fontSize: '11px', color: '#64748B' }}>
              <ShieldCheck size={13} color="#7C3AED" />
              <span>Your contact details stay confidential with Zeal Pharmacure</span>
            </div>
          </form>
        )}
      </div>
    </div>
    </BodyPortal>
  );
};
