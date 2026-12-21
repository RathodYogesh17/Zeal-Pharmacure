import React, { useState } from 'react';
import { Building2, Send, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import type { IProduct } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { validateB2BCustomerFields } from '../../utils/pharmaUtils';
import { VerifiedUserBadge } from '../common/VerifiedUserBadge';

export interface ProductLeadFormState {
  fullName: string;
  phone: string;
  email: string;
  companyName: string;
  city: string;
  state: string;
  drugLicenseNumber: string;
  quantity: string;
  message: string;
}

interface ProductDetailLeadFormProps {
  product: IProduct;
  leadForm: ProductLeadFormState;
  setLeadForm: React.Dispatch<React.SetStateAction<ProductLeadFormState>>;
  submittingLead: boolean;
  leadSuccess: string;
  leadError: string;
  handleLeadSubmit: (e: React.FormEvent) => void;
}

export const ProductDetailLeadForm: React.FC<ProductDetailLeadFormProps> = ({
  product,
  leadForm,
  setLeadForm,
  submittingLead,
  leadSuccess,
  leadError,
  handleLeadSubmit,
}) => {
  const { user } = useAuth();
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    city?: string;
    state?: string;
    quantity?: string;
    consent?: string;
  }>({});

  const handleInputChange = (field: keyof ProductLeadFormState, val: string) => {
    setLeadForm((prev) => ({ ...prev, [field]: val }));
    if (fieldErrors[field as keyof typeof fieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const onSubmitLocal = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateB2BCustomerFields(
      {
        fullName: leadForm.fullName,
        phone: leadForm.phone,
        email: leadForm.email,
        city: leadForm.city,
        state: leadForm.state,
      },
      user
    );

    const errs: typeof fieldErrors = { ...validation.errors };
    if (!leadForm.quantity.trim()) {
      errs.quantity = 'Required quantity is required';
    }
    if (!privacyConsent) {
      errs.consent = 'Please accept the privacy consent before submitting';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    handleLeadSubmit(e);
  };

  const getInputStyle = (field?: keyof typeof fieldErrors) => ({
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: field && fieldErrors[field] ? '1.5px solid #EF4444' : '1.5px solid #CBD5E1',
    boxShadow: field && fieldErrors[field] ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
    fontSize: '13.5px',
    outline: 'none',
    background: '#F8FAFC',
    boxSizing: 'border-box' as const,
    transition: 'border-color 0.2s, box-shadow 0.2s',
  });

  const renderError = (field: keyof typeof fieldErrors) => {
    if (!fieldErrors[field]) return null;
    return (
      <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, lineHeight: 1.35, marginTop: '4px', display: 'block' }}>
        {fieldErrors[field]}
      </span>
    );
  };

  return (
    <div id="product-stockist-enquiry-form" className="zp-product-leadform-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          paddingBottom: '20px',
          borderBottom: '1px solid #F1F5F9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#EDE9FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--zp-primary)',
              flexShrink: 0,
            }}
          >
            <Building2 size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Stockist Distribution &amp; Wholesale Enquiry
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '3px 0 0 0' }}>
              Enquire for authorized stockist partnership or bulk supply of <strong>{product.name}</strong>.
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            padding: '6px 14px',
            borderRadius: '100px',
            fontSize: '12.5px',
            fontWeight: 700,
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
          Stockist &amp; Wholesale Desk
        </div>
      </div>

      <VerifiedUserBadge user={user} style={{ marginBottom: '20px' }} />

      {leadSuccess && (
        <div
          style={{
            background: '#ECFDF5',
            border: '1px solid #A7F3D0',
            color: '#065F46',
            padding: '14px 16px',
            borderRadius: '12px',
            fontSize: '13.5px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <CheckCircle2 size={18} style={{ color: '#10B981', flexShrink: 0 }} />
          <div>{leadSuccess}</div>
        </div>
      )}

      {leadError && (
        <div
          style={{
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            padding: '14px 16px',
            borderRadius: '12px',
            fontSize: '13.5px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <AlertCircle size={18} style={{ color: '#EF4444', flexShrink: 0 }} />
          <div>{leadError}</div>
        </div>
      )}

      <form onSubmit={onSubmitLocal} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="zp-product-leadform-grid">
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Full Name *
            </label>
            <input
              type="text"
              placeholder="Enter Your Full Name"
              value={leadForm.fullName}
              onChange={(e) => handleInputChange('fullName', e.target.value)}
              style={getInputStyle('fullName')}
            />
            {renderError('fullName')}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Mobile Number *
            </label>
            <input
              type="tel"
              placeholder="Enter Your 10-Digit Mobile Number"
              value={leadForm.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              style={getInputStyle('phone')}
            />
            {renderError('phone')}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Business Email *
            </label>
            <input
              type="email"
              placeholder="Enter Your Business Email"
              value={leadForm.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              style={getInputStyle('email')}
            />
            {renderError('email')}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Business / Pharmacy Name (Optional)
            </label>
            <input
              type="text"
              placeholder="Enter Your Business / Pharmacy Name"
              value={leadForm.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              style={getInputStyle()}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Drug License No. (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 20B/21B..."
              value={leadForm.drugLicenseNumber}
              onChange={(e) => handleInputChange('drugLicenseNumber', e.target.value)}
              style={getInputStyle()}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              Required Quantity *
            </label>
            <input
              type="text"
              placeholder="e.g. 100 Packs"
              value={leadForm.quantity}
              onChange={(e) => handleInputChange('quantity', e.target.value)}
              style={getInputStyle('quantity')}
            />
            {renderError('quantity')}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              District / City *
            </label>
            <input
              type="text"
              placeholder="Enter Your District / City"
              value={leadForm.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              style={getInputStyle('city')}
            />
            {renderError('city')}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
              State *
            </label>
            <input
              type="text"
              placeholder="Enter Your State"
              value={leadForm.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              style={getInputStyle('state')}
            />
            {renderError('state')}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
            Purchase Requirement / Message (Optional)
          </label>
          <textarea
            rows={3}
            placeholder={`Share your target district, bulk requirement, or stockist queries for ${product.name}...`}
            value={leadForm.message}
            onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '10px',
              border: '1.5px solid #CBD5E1',
              fontSize: '13.5px',
              outline: 'none',
              background: '#F8FAFC',
              resize: 'vertical',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', fontSize: '12.5px', color: '#475569' }}>
            <input
              type="checkbox"
              checked={privacyConsent}
              onChange={(e) => {
                setPrivacyConsent(e.target.checked);
                if (fieldErrors.consent) setFieldErrors((prev) => ({ ...prev, consent: undefined }));
              }}
              style={{ marginTop: '3px', accentColor: '#7C3AED' }}
            />
            <span>
              I agree to allow Zeal Pharmacure to contact me via phone, WhatsApp, or email regarding this stockist &amp; wholesale product enquiry.
            </span>
          </label>
          {renderError('consent')}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginTop: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748B' }}>
            <ShieldCheck size={18} color="#10B981" style={{ flexShrink: 0 }} />
            <span>Direct Surat Business Development Desk • Trade Pricing via Enquiry</span>
          </div>

          <button
            type="submit"
            disabled={submittingLead}
            className="btn btn-primary"
            style={{
              borderRadius: '10px',
              padding: '12px 28px',
              fontSize: '14px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minWidth: 'min(100%, 220px)',
              maxWidth: '100%',
            }}
          >
            <Send size={16} />
            <span>{submittingLead ? 'Submitting Enquiry...' : 'Submit Stockist Enquiry'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
