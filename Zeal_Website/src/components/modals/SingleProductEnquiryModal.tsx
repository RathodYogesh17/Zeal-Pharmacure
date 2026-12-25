import React, { useState } from 'react';
import {
  X,
  Send,
  ShieldCheck,
  Package,
  MessageSquare,
  Pill,
} from 'lucide-react';
import type { IProduct } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { enquiryService } from '../../api/enquiryService';
import { FormAlert, SuccessStateView, ThemedSelect, BodyPortal } from '../common';
import { VerifiedUserBadge } from '../common/VerifiedUserBadge';
import { getMediaUrl } from '../../utils/mediaUtils';
import { B2BCustomerFields } from '../common/forms';
import { buildProductWhatsAppMessage } from '../../utils/whatsappMessageBuilder';
import { validateB2BCustomerFields, PACK_UNIT_OPTIONS } from '../../utils/pharmaUtils';

interface SingleProductEnquiryModalProps {
  product: IProduct | null;
  onClose: () => void;
  initialQuantity?: string;
  enquiryTypeLabel?: string;
}

export const SingleProductEnquiryModal: React.FC<SingleProductEnquiryModalProps> = ({
  product,
  onClose,
  initialQuantity,
  enquiryTypeLabel,
}) => {
  const { user } = useAuth();
  const { settings } = useSiteSettings();
  const isSubmittingRef = React.useRef(false);

  const [quantityCount, setQuantityCount] = useState<number | string>(100);
  const [selectedUnit, setSelectedUnit] = useState<string>('Boxes');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    companyName: '',
    city: '',
    state: '',
    quantity: '100 Boxes',
    drugLicenseNumber: '',
    gstNumber: '',
    message: '',
  });

  React.useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user]);

  React.useEffect(() => {
    if (!product) return;
    if (initialQuantity && initialQuantity.trim()) {
      const match = initialQuantity.trim().match(/^(\d+)/);
      const count = match ? Number(match[1]) : 100;
      const lower = initialQuantity.toLowerCase();
      const unit = lower.includes('box') ? 'Boxes' : lower.includes('strip') ? 'Strips' : 'Boxes';
      setQuantityCount(count);
      setSelectedUnit(unit);
      setFormData((prev) => ({ ...prev, quantity: `${count} ${unit}` }));
    } else {
      setQuantityCount(100);
      setSelectedUnit('Boxes');
      setFormData((prev) => ({ ...prev, quantity: '100 Boxes' }));
    }
  }, [product, initialQuantity]);

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    city?: string;
    state?: string;
  }>({});

  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    const validation = validateB2BCustomerFields(formData, user);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      return;
    }
    const { effectiveName, cleanPhone, effectiveEmail } = validation.sanitized;

    isSubmittingRef.current = true;
    setLoading(true);
    setErrorMsg('');
    try {
      await enquiryService.submitProductEnquiry({
        enquiryType: Number(quantityCount) >= 50 ? 'BULK_PRODUCT' : 'SINGLE_PRODUCT',
        productId: product._id,
        product: product._id,
        productSlug: product.slug,
        name: effectiveName,
        fullName: effectiveName,
        phone: cleanPhone,
        email: effectiveEmail,
        companyName: formData.companyName.trim() || undefined,
        city: formData.city.trim(),
        state: formData.state.trim(),
        quantity: Number(quantityCount) || undefined,
        quantityUnit: selectedUnit,
        drugLicenseNumber: formData.drugLicenseNumber.trim() || undefined,
        gstNumber: formData.gstNumber.trim() || undefined,
        message:
          formData.message.trim() ||
          `${enquiryTypeLabel || 'Wholesale / Product Enquiry'} for ${product.name} (${product.genericName || ''}) - Qty: ${formData.quantity} - Pack: ${product.packaging || 'Standard Pack'}`,
        source: 'PRODUCT_PAGE',
      });

      setSuccessMsg(
        `Thank you! Your enquiry for ${product.name} (${formData.quantity}) has been registered. Our business team will connect with you shortly.`
      );

      setTimeout(() => {
        onClose();
        setSuccessMsg('');
      }, 3500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit enquiry. Please check your contact information and try again.');
    } finally {
      isSubmittingRef.current = false;
      setLoading(false);
    }
  };

  const handleWhatsAppClick = () => {
    const waText = buildProductWhatsAppMessage({
      productName: product.name,
      genericName: product.genericName,
      dosageForm: product.dosageForm,
      packaging: product.packaging,
      mrp: product.mrp,
      fullName: formData.name || user?.name || '',
      phone: formData.phone || user?.phone || '',
      email: formData.email || user?.email || '',
      companyName: formData.companyName,
      city: formData.city,
      state: formData.state,
      quantity: formData.quantity,
      drugLicenseNumber: formData.drugLicenseNumber,
      gstNumber: formData.gstNumber,
      message: formData.message,
      authUser: user ? { name: user.name, phone: user.phone || formData.phone, email: user.email } : undefined,
    });
    const waTarget = (settings?.whatsappNumber || '919909160190').replace(/[^0-9]/g, '');
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(waText)}`, '_blank');
  };

  return (
    <BodyPortal>
      <div className="zp-modal-overlay" onClick={onClose}>
      <div
        className="zp-modal-box"
        style={{ maxWidth: '680px', maxHeight: '92vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Product Preview */}
        <div
          className="zp-modal-header"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
            paddingBottom: '18px',
            borderBottom: '1.5px solid #F1F5F9',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            {/* Product Thumbnail Stage */}
            <div
              className="zp-modal-thumb"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '12px',
                background: '#FAF5FF',
                border: '1.5px solid #EDE9FE',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {product.featuredImage ? (
                <img
                  src={getMediaUrl(product.featuredImage)}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }}
                />
              ) : (
                <Pill size={28} color="#7C3AED" />
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <span className="zp-badge-purple" style={{ fontSize: '11px', padding: '3px 8px' }}>
                  {product.dosageForm || 'Formulation'}
                </span>
                <span className="zp-badge-green zp-hide-mobile-app" style={{ fontSize: '11px', padding: '3px 8px' }}>
                  {enquiryTypeLabel || 'Wholesale & Stockist Supply'}
                </span>
                {product.prescriptionType && (
                  <span
                    className="zp-hide-mobile-app"
                    style={{
                      background: '#F1F5F9',
                      color: '#475569',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    {product.prescriptionType}
                  </span>
                )}
              </div>

              <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#0F172A', margin: 0, lineHeight: 1.25 }}>
                Enquire for {product.name}
              </h3>
              <p style={{ fontSize: '12px', color: '#7C3AED', fontWeight: 600, margin: '2px 0 0 0' }}>
                {product.genericName} • {product.packaging || 'Commercial Packaging'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="zp-modal-close-btn"
            title="Close"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#F1F5F9',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748B',
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Verified User Badge */}
        <VerifiedUserBadge user={user} />

        {/* Composition Snippet */}
        <div
          style={{
            background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%)',
            border: '1px solid #DDD6FE',
            borderRadius: '10px',
            padding: '10px 14px',
            marginBottom: '18px',
            fontSize: '12.5px',
            color: '#4C1D95',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <ShieldCheck size={16} color="#7C3AED" style={{ flexShrink: 0 }} />
          <span>
            <strong>Composition:</strong> {product.composition || 'Active Pharmaceutical Formulation'}
          </span>
        </div>

        {/* Success Feedback View */}
        {successMsg ? (
          <SuccessStateView
            title="Enquiry Registered Successfully!"
            message={successMsg}
            actionButtonText="Back to Formulations"
            onAction={onClose}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <FormAlert type="error" message={errorMsg} onClose={() => setErrorMsg('')} />

            {/* Quantity & Unit Selector */}
            <div>
              <label className="zp-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Package size={13} color="#7C3AED" />
                <span>ESTIMATED QUANTITY & PACK TYPE</span>
              </label>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 100"
                  value={quantityCount}
                  onChange={(e) => {
                    const val = e.target.value;
                    setQuantityCount(val);
                    setFormData((prev) => ({ ...prev, quantity: val ? `${val} ${selectedUnit}` : '' }));
                  }}
                  className="zp-input"
                  style={{ flex: '1 1 120px', fontWeight: 700 }}
                />

                <div style={{ flex: '1 1 200px' }}>
                  <ThemedSelect
                    value={selectedUnit}
                    onChange={(u) => {
                      setSelectedUnit(u);
                      setFormData((prev) => ({ ...prev, quantity: quantityCount ? `${quantityCount} ${u}` : u }));
                    }}
                    options={PACK_UNIT_OPTIONS}
                    buttonStyle={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: '#FAF5FF',
                      border: '1.5px solid #DDD6FE',
                      color: '#7C3AED',
                      fontWeight: 700,
                      fontSize: '13px',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>Quick Select:</span>
                {[50, 100, 200, 500, 1000].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setQuantityCount(num);
                      setFormData((prev) => ({ ...prev, quantity: `${num} ${selectedUnit}` }));
                    }}
                    style={{
                      background: String(quantityCount) === String(num) ? '#EDE9FE' : '#F8FAFC',
                      color: String(quantityCount) === String(num) ? '#7C3AED' : '#64748B',
                      border: String(quantityCount) === String(num) ? '1px solid #7C3AED' : '1px solid #E2E8F0',
                      padding: '3px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {num} {selectedUnit}
                  </button>
                ))}
              </div>
            </div>

            {/* Reusable B2B Customer Fields */}
            <B2BCustomerFields
              formData={{
                fullName: formData.name,
                phone: formData.phone,
                email: formData.email,
                companyName: formData.companyName,
                city: formData.city,
                state: formData.state,
                drugLicenseNumber: formData.drugLicenseNumber,
                gstNumber: formData.gstNumber,
                message: formData.message,
              }}
              onChange={(field, val) => {
                const key = field === 'fullName' ? 'name' : field;
                setFormData((prev) => ({ ...prev, [key]: val }));
                if (fieldErrors[field as keyof typeof fieldErrors]) {
                  setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
                }
              }}
              errors={fieldErrors}
              showCompany={true}
              showDrugLicense={true}
              showGst={true}
              showMessage={true}
            />

            {/* Footer Buttons */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                paddingTop: '10px',
                borderTop: '1.5px solid #F1F5F9',
              }}
            >
              <button
                type="button"
                onClick={handleWhatsAppClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#059669',
                  background: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  padding: '9px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <MessageSquare size={15} color="#059669" />
                <span>Instant WhatsApp Enquiry (Verified)</span>
              </button>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="zp-btn-secondary"
                  style={{ padding: '9px 18px', fontSize: '13px' }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="zp-btn-primary"
                  style={{ padding: '9px 24px', fontSize: '13px', fontWeight: 700 }}
                >
                  <Send size={14} />
                  <span>{loading ? 'Submitting...' : 'Submit Product Enquiry'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
    </BodyPortal>
  );
};
