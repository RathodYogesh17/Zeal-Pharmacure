import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Mail, Phone, Building2, MapPin, Package, Layers } from 'lucide-react';
import { enquiryService } from '../../api/enquiryService';
import { useAuth } from '../../context/AuthContext';
import { validateB2BCustomerFields } from '../../utils/pharmaUtils';
import { FormInput, FormTextarea, Button, FormAlert, ThemedSelect } from '../common';
import { VerifiedUserBadge } from '../common/VerifiedUserBadge';

export type ContactInquiryNature =
  | 'Stockist / Distributor Partnership'
  | 'Single Product Enquiry'
  | 'Multiple Products / Bulk Purchase'
  | 'Institutional / Hospital Supply'
  | 'Pharmaceutical Product Information'
  | 'General Business Enquiry'
  | 'Other Enquiry';

const INQUIRY_SUBJECT_OPTIONS: Array<{
  value: ContactInquiryNature;
  label: string;
  subtitle: string;
}> = [
  {
    value: 'Stockist / Distributor Partnership',
    label: 'Stockist / Distributor Partnership',
    subtitle: 'Authorized territory distribution & stockist onboarding',
  },
  {
    value: 'Single Product Enquiry',
    label: 'Single Product Enquiry',
    subtitle: 'Wholesale pricing, pack details & availability for one product',
  },
  {
    value: 'Multiple Products / Bulk Purchase',
    label: 'Multiple Products / Bulk Purchase',
    subtitle: 'Multi-item commercial order or wholesale bulk purchase',
  },
  {
    value: 'Institutional / Hospital Supply',
    label: 'Institutional / Hospital Supply',
    subtitle: 'Hospital tenders, institution sourcing & bulk supply contracts',
  },
  {
    value: 'Pharmaceutical Product Information',
    label: 'Pharmaceutical Product Information',
    subtitle: 'Composition, dosage form, packaging & product dossiers',
  },
  {
    value: 'General Business Enquiry',
    label: 'General Business Enquiry',
    subtitle: 'Corporate collaborations & general business discussions',
  },
  {
    value: 'Other Enquiry',
    label: 'Other Enquiry',
    subtitle: 'Any other questions or assistance needed',
  },
];

interface ContactFormFields {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  city: string;
  state: string;
  subject: ContactInquiryNature;
  territoryDistrict: string;
  expectedVolume: string;
  productName: string;
  productRequirements: string;
  quantity: string;
  supplyRequirements: string;
  message: string;
}

type ContactFieldErrors = Partial<Record<keyof ContactFormFields, string>>;

export interface ContactFormProps {
  selectedSubject?: ContactInquiryNature;
}

const getInitialFormState = (
  user: { name?: string; email?: string; phone?: string } | null | undefined,
  subject: ContactInquiryNature = 'Stockist / Distributor Partnership'
): ContactFormFields => ({
  fullName: user?.name || '',
  email: user?.email || '',
  phone: user?.phone || '',
  companyName: '',
  city: '',
  state: '',
  subject,
  territoryDistrict: '',
  expectedVolume: '',
  productName: '',
  productRequirements: '',
  quantity: '',
  supplyRequirements: '',
  message: '',
});

export const ContactForm: React.FC<ContactFormProps> = ({ selectedSubject }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<ContactFormFields>(() =>
    getInitialFormState(user, selectedSubject || 'Stockist / Distributor Partnership')
  );

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (selectedSubject) {
      setFormData((prev) => ({ ...prev, subject: selectedSubject }));
      setFieldErrors({});
    }
  }, [selectedSubject]);

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});

  const isSubmittingRef = useRef(false);
  const lastSubmittedRef = useRef<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof ContactFieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleInquiryTypeChange = (val: string) => {
    setFormData((prev) => ({
      ...prev,
      subject: val as ContactInquiryNature,
      territoryDistrict: '',
      expectedVolume: '',
      productName: '',
      productRequirements: '',
      quantity: '',
      supplyRequirements: '',
    }));
    setFieldErrors({});
  };

  const buildStructuredMessage = (data: ContactFormFields): string => {
    const details: string[] = [];
    if (data.subject === 'Stockist / Distributor Partnership') {
      if (data.territoryDistrict.trim()) details.push(`Target Territory/District: ${data.territoryDistrict.trim()}`);
      if (data.expectedVolume.trim()) details.push(`Expected Monthly Volume: ${data.expectedVolume.trim()}`);
    } else if (data.subject === 'Single Product Enquiry') {
      if (data.productName.trim()) details.push(`Product Name: ${data.productName.trim()}`);
      if (data.quantity.trim()) details.push(`Required Quantity: ${data.quantity.trim()}`);
    } else if (data.subject === 'Multiple Products / Bulk Purchase') {
      if (data.productRequirements.trim()) details.push(`Product Requirements: ${data.productRequirements.trim()}`);
      if (data.quantity.trim()) details.push(`Expected Quantity: ${data.quantity.trim()}`);
    } else if (data.subject === 'Institutional / Hospital Supply') {
      if (data.companyName.trim()) details.push(`Institution / Company: ${data.companyName.trim()}`);
      if (data.supplyRequirements.trim()) details.push(`Supply Requirements: ${data.supplyRequirements.trim()}`);
    }
    return details.length > 0
      ? `${details.join(' | ')}\n\nMessage: ${data.message.trim()}`
      : data.message.trim();
  };

  const mapBackendEnquiryType = (subject: ContactInquiryNature): string => {
    switch (subject) {
      case 'Stockist / Distributor Partnership':
        return 'FRANCHISE';
      case 'Single Product Enquiry':
        return 'SINGLE_PRODUCT';
      case 'Multiple Products / Bulk Purchase':
      case 'Institutional / Hospital Supply':
        return 'BULK_PRODUCT';
      default:
        return 'GENERAL';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    setErrorMsg('');
    setSuccessMsg('');

    const validation = validateB2BCustomerFields(
      {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        state: formData.state,
      },
      user
    );

    const errs: ContactFieldErrors = {
      ...validation.errors,
    };

    if (formData.subject === 'Single Product Enquiry') {
      if (!formData.productName.trim()) errs.productName = 'Product name is required';
      if (!formData.quantity.trim()) errs.quantity = 'Required quantity is required';
    } else if (formData.subject === 'Multiple Products / Bulk Purchase') {
      if (!formData.productRequirements.trim()) {
        errs.productRequirements = 'Please specify the required products';
      }
      if (!formData.quantity.trim()) errs.quantity = 'Expected quantity is required';
    } else if (formData.subject === 'Institutional / Hospital Supply') {
      if (!formData.companyName.trim()) {
        errs.companyName = 'Institution or company name is required';
      }
      if (!formData.supplyRequirements.trim()) {
        errs.supplyRequirements = 'Please specify institutional supply requirements';
      }
    }

    if (!formData.message.trim()) {
      errs.message = 'Please enter your message';
    } else if (formData.message.trim().length < 5) {
      errs.message = 'Message must be at least 5 characters';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    const { effectiveName, cleanPhone, effectiveEmail } = validation.sanitized;
    const structuredMessage = buildStructuredMessage(formData);
    const fingerprint = `${effectiveEmail.toLowerCase()}|${cleanPhone}|${formData.subject}|${structuredMessage}`;

    if (lastSubmittedRef.current === fingerprint) {
      setErrorMsg('You have already submitted this enquiry. Our business team will contact you shortly.');
      return;
    }

    isSubmittingRef.current = true;
    setSubmitting(true);

    try {
      const numericQtyMatch = formData.quantity.trim().match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
      const numericQty = numericQtyMatch ? Number(numericQtyMatch[1]) : undefined;
      const qtyUnitText = numericQtyMatch && numericQtyMatch[2]
        ? numericQtyMatch[2].trim()
        : formData.quantity.trim();

      await enquiryService.submitContactEnquiry({
        name: effectiveName,
        fullName: effectiveName,
        email: effectiveEmail,
        phone: cleanPhone,
        companyName: formData.companyName.trim() || undefined,
        city: formData.city.trim(),
        state: formData.state.trim(),
        district: formData.territoryDistrict.trim() || formData.city.trim(),
        territoryDistrict: formData.territoryDistrict.trim() || undefined,
        preferredTerritory: formData.territoryDistrict.trim() || undefined,
        investmentBudget: formData.expectedVolume.trim() || undefined,
        quantity: numericQty,
        quantityUnit: qtyUnitText ? qtyUnitText.slice(0, 50) : undefined,
        subject: formData.subject,
        message: structuredMessage,
        enquiryType: mapBackendEnquiryType(formData.subject),
        source: 'CONTACT_PAGE',
      });

      lastSubmittedRef.current = fingerprint;
      setSuccessMsg(
        'Thank you for contacting Zeal Pharmacure. Your business enquiry has been received and our team will connect with you shortly.'
      );
      setFormData(getInitialFormState(user, formData.subject));
      setFieldErrors({});
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'Unable to submit your enquiry right now. Please verify your details and try again.'
      );
    } finally {
      isSubmittingRef.current = false;
      setSubmitting(false);
    }
  };

  const isStockist = formData.subject === 'Stockist / Distributor Partnership';
  const isSingleProduct = formData.subject === 'Single Product Enquiry';
  const isBulkPurchase = formData.subject === 'Multiple Products / Bulk Purchase';
  const isInstitutional = formData.subject === 'Institutional / Hospital Supply';

  return (
    <div className="zp-card-box" style={{ padding: 'clamp(14px, 4vw, 36px)', borderRadius: '20px' }}>
      <div style={{ marginBottom: '24px' }}>
        <span className="zp-badge-purple" style={{ fontSize: '12px', padding: '4px 12px', marginBottom: '8px' }}>
          <Send size={13} />
          <span>Direct Business Enquiry</span>
        </span>
        <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#0F172A', fontFamily: 'var(--font-heading, "Outfit", sans-serif)' }}>
          Send Us a Business Enquiry
        </h3>
        <p style={{ fontSize: '13.5px', color: '#64748B', marginTop: '4px', lineHeight: 1.55 }}>
          Tell us about your pharmaceutical product requirements or distribution interests. Our business team will connect with you.
        </p>
      </div>

      <VerifiedUserBadge user={user} style={{ marginBottom: '18px' }} />

      <FormAlert
        type="success"
        message={successMsg}
        onClose={() => setSuccessMsg('')}
        style={{ marginBottom: '18px' }}
      />
      <FormAlert
        type="error"
        message={errorMsg}
        onClose={() => setErrorMsg('')}
        style={{ marginBottom: '18px' }}
      />

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <FormInput
          label="Full Name"
          name="fullName"
          required
          placeholder="Enter Your Full Name"
          value={formData.fullName}
          onChange={handleChange}
          error={fieldErrors.fullName}
          leftIcon={<User size={16} />}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
          <FormInput
            label="Email Address"
            type="email"
            name="email"
            required
            placeholder="Enter Your Email Address"
            value={formData.email}
            onChange={handleChange}
            error={fieldErrors.email}
            leftIcon={<Mail size={16} />}
          />

          <FormInput
            label="Mobile Number"
            type="tel"
            name="phone"
            required
            placeholder="Enter Your 10-Digit Mobile Number"
            value={formData.phone}
            onChange={handleChange}
            error={fieldErrors.phone}
            leftIcon={<Phone size={16} />}
          />
        </div>

        {!isInstitutional && (
          <FormInput
            label="Company / Business Name (Optional)"
            name="companyName"
            placeholder="Enter Your Business / Company Name"
            value={formData.companyName}
            onChange={handleChange}
            leftIcon={<Building2 size={16} />}
          />
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
          <FormInput
            label="City / District"
            name="city"
            required
            placeholder="Enter Your City / District"
            value={formData.city}
            onChange={handleChange}
            error={fieldErrors.city}
          />

          <FormInput
            label="State"
            name="state"
            required
            placeholder="Enter Your State"
            value={formData.state}
            onChange={handleChange}
            error={fieldErrors.state}
          />
        </div>

        <div>
          <ThemedSelect
            label="Nature of Inquiry"
            required
            value={formData.subject}
            onChange={handleInquiryTypeChange}
            options={INQUIRY_SUBJECT_OPTIONS}
            placeholder="Select nature of inquiry"
            searchable={false}
          />
        </div>

        {isStockist && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
            <FormInput
              label="Target Territory / District"
              name="territoryDistrict"
              placeholder="Enter Target Territory / District"
              value={formData.territoryDistrict}
              onChange={handleChange}
              leftIcon={<MapPin size={16} />}
            />
            <FormInput
              label="Expected Monthly Business Volume"
              name="expectedVolume"
              placeholder="e.g. ₹1–3 Lakhs / Month"
              value={formData.expectedVolume}
              onChange={handleChange}
            />
          </div>
        )}

        {isSingleProduct && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
            <FormInput
              label="Product Name"
              name="productName"
              required
              placeholder="Enter Product Name"
              value={formData.productName}
              onChange={handleChange}
              error={fieldErrors.productName}
              leftIcon={<Package size={16} />}
            />
            <FormInput
              label="Required Quantity"
              name="quantity"
              required
              placeholder="e.g. 50 Boxes"
              value={formData.quantity}
              onChange={handleChange}
              error={fieldErrors.quantity}
            />
          </div>
        )}

        {isBulkPurchase && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
            <FormInput
              label="Product Requirements"
              name="productRequirements"
              required
              placeholder="e.g. ACLOZ-SP, AMLOAL-AT, ZEALCOVIT"
              value={formData.productRequirements}
              onChange={handleChange}
              error={fieldErrors.productRequirements}
              leftIcon={<Layers size={16} />}
            />
            <FormInput
              label="Expected Quantity"
              name="quantity"
              required
              placeholder="e.g. 200 Boxes / Mixed Assortment"
              value={formData.quantity}
              onChange={handleChange}
              error={fieldErrors.quantity}
            />
          </div>
        )}

        {isInstitutional && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '14px' }}>
            <FormInput
              label="Institution / Hospital / Company Name"
              name="companyName"
              required
              placeholder="Enter Institution / Hospital / Company Name"
              value={formData.companyName}
              onChange={handleChange}
              error={fieldErrors.companyName}
              leftIcon={<Building2 size={16} />}
            />
            <FormInput
              label="Supply Requirements"
              name="supplyRequirements"
              required
              placeholder="e.g. Monthly tender / bulk tablet & syrup supply"
              value={formData.supplyRequirements}
              onChange={handleChange}
              error={fieldErrors.supplyRequirements}
            />
          </div>
        )}

        <FormTextarea
          label="Your Message"
          name="message"
          required
          rows={4}
          maxLength={600}
          showCount
          placeholder="Please share details about your enquiry, preferred products, or business requirements..."
          value={formData.message}
          onChange={handleChange}
          error={fieldErrors.message}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          disabled={submitting}
          leftIcon={<Send size={16} />}
          fullWidth
          style={{ marginTop: '6px' }}
        >
          Submit Business Enquiry
        </Button>
      </form>
    </div>
  );
};
