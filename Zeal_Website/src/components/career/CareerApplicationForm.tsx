import React, { useState, useMemo } from 'react';
import {FileText,CheckCircle2, AlertCircle, UploadCloud, Send, X, Briefcase, MapPin, MessageCircle,} from 'lucide-react';
import { careerService } from '../../api/careerService';
import type { IJobOpening } from '../../types';
import { ThemedSelect } from '../common/ThemedSelect';
import { VerifiedUserBadge } from '../common/VerifiedUserBadge';
import { buildCareerWhatsAppMessage } from '../../utils/whatsappMessageBuilder';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { useAuth } from '../../context/AuthContext';

export interface CareerApplicationFormProps {
  jobs?: IJobOpening[];
  selectedJobId?: string;
  selectedJobTitle?: string;
  onJobSelect?: (id: string, title: string) => void;
  targetJob?: IJobOpening;
}

import { CAREER_ROLE_PRESETS, ZEAL_SINGLE_LOCATION } from '../../constants/careerPresets';
import { CAREER_DEPARTMENTS } from '../../utils/pharmaUtils';

const DEFAULT_POSITIONS = CAREER_ROLE_PRESETS.map((p, idx) => ({
  _id: `preset-role-${idx + 1}`,
  title: p.title,
  department: p.department,
  location: ZEAL_SINGLE_LOCATION,
}));

export const CareerApplicationForm: React.FC<CareerApplicationFormProps> = ({
  jobs = [],
  selectedJobId = '',
  selectedJobTitle = '',
  onJobSelect,
  targetJob,
}) => {
  const { settings } = useSiteSettings();
  const { user } = useAuth();
  const allPositions = jobs && jobs.length > 0 ? jobs : DEFAULT_POSITIONS;
  const hrWhatsAppNumber = (settings?.whatsappNumber || settings?.hrHelpline || '919909160190').replace(/[^0-9]/g, '');
  const [internalJobId, setInternalJobId] = useState(selectedJobId || 'general-opening');
  const [internalJobTitle, setInternalJobTitle] = useState(selectedJobTitle || 'General / Future Opportunity');
  const [selectedDepartment, setSelectedDepartment] = useState<string>(
    targetJob?.department || CAREER_DEPARTMENTS[0]
  );

  React.useEffect(() => {
    if (selectedJobId) setInternalJobId(selectedJobId);
    if (selectedJobTitle) setInternalJobTitle(selectedJobTitle);
  }, [selectedJobId, selectedJobTitle]);

  React.useEffect(() => {
    if (targetJob?.department) {
      setSelectedDepartment(targetJob.department);
    }
  }, [targetJob]);

  const activeJobId = onJobSelect ? (selectedJobId || internalJobId) : internalJobId;
  const activeJobTitle = onJobSelect ? (selectedJobTitle || internalJobTitle) : internalJobTitle;

  const departmentOptions = useMemo(
    () => CAREER_DEPARTMENTS.map((dept) => ({ value: dept, label: dept })),
    []
  );

  const positionOptions = useMemo(() => {
    const list = allPositions.map((p) => ({
      value: p._id,
      label: p.title,
      subtitle: `${p.department} • ${p.location}`,
      category: p.department,
    }));
    return [
      ...list,
      {
        value: 'general-opening',
        label: 'General / Other Openings',
        subtitle: 'Submit CV for upcoming department expansions',
      },
    ];
  }, [allPositions]);

  const experienceOptions = [
    { value: 'Fresher (0-1 Year)', label: 'Fresher (0 - 1 Year)' },
    { value: '1-2 Years', label: '1 - 2 Years' },
    { value: '2-5 Years', label: '2 - 5 Years' },
    { value: '5+ Years', label: '5+ Years' },
  ];

  const qualificationOptions = [
    { value: 'B.Pharm (State Pharmacy Council Registered)', label: 'B.Pharm (Registered Pharmacist)' },
    { value: 'D.Pharm (State Pharmacy Council Registered)', label: 'D.Pharm (Registered Pharmacist)' },
    { value: 'M.Pharm', label: 'M.Pharm' },
    { value: 'B.Com / M.Com', label: 'B.Com / M.Com' },
    { value: 'BBA / MBA', label: 'BBA / MBA' },
    { value: 'B.Sc / M.Sc', label: 'B.Sc / M.Sc' },
    { value: 'Any Graduate / Diploma', label: 'Any Graduate / Diploma' },
  ];

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    whatsappNumber: user?.phone || '',
    currentCity: '',
    currentState: '',
    qualification: 'B.Pharm (State Pharmacy Council Registered)',
    totalExperience: '1-2 Years',
    currentCompany: '',
    currentDesignation: '',
    currentCtc: '',
    expectedCtc: '',
    noticePeriod: '',
    coverNote: '',
  });

  React.useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        whatsappNumber: prev.whatsappNumber || user.phone || '',
      }));
    }
  }, [user]);

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [consentGiven, setConsentGiven] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    resumeFile?: string;
    consent?: string;
  }>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name as keyof typeof fieldErrors]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setSubmitError('Resume file size exceeds 10MB limit.');
        return;
      }
      setResumeFile(file);
      setSubmitError('');
      setFieldErrors((prev) => ({ ...prev, resumeFile: undefined }));
    }
  };

  const handleRemoveFile = () => {
    setResumeFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    const errs: typeof fieldErrors = {};
    const effName = form.fullName.trim() || user?.name || '';
    if (!effName) {
      errs.fullName = 'Full legal name is required';
    } else if (effName.length < 2) {
      errs.fullName = 'Name must be at least 2 characters';
    }

    const effEmail = form.email.trim() || user?.email || '';
    if (!effEmail) {
      errs.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effEmail)) {
      errs.email = 'Please enter a valid email address';
    }

    const effPhone = form.phone.trim() || user?.phone || '';
    const rawDigits = effPhone.replace(/[\s\-\(\)\+]/g, '');
    const cleanPhone = rawDigits.length > 10 && rawDigits.startsWith('91') ? rawDigits.slice(2) : rawDigits;
    if (!rawDigits) {
      errs.phone = 'Mobile number is required';
    } else if (!/^[0-9]{10}$/.test(cleanPhone)) {
      errs.phone = 'Please enter a valid 10-digit mobile number';
    }

    if (!resumeFile) {
      errs.resumeFile = 'Please attach your PDF or DOCX resume';
    } else if (!/\.(pdf|doc|docx)$/i.test(resumeFile.name)) {
      errs.resumeFile = 'Resume must be a PDF, DOC, or DOCX file';
    }

    if (!consentGiven) {
      errs.consent = 'Please accept the privacy & application consent checkbox';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setSubmitting(true);

    try {
      const effectiveJobId = targetJob?._id || activeJobId;
      const effectiveJobTitle = targetJob?.title || activeJobTitle || 'General / Future Opportunity';
      const matchedJob = allPositions.find((p) => p._id === effectiveJobId);
      const effectiveDept = targetJob?.department || matchedJob?.department || selectedDepartment || 'Pharmacy & Quality Check';

      const formData = new FormData();
      formData.append('fullName', effName);
      formData.append('email', effEmail);
      formData.append('phone', cleanPhone);
      if (form.whatsappNumber.trim()) {
        formData.append('whatsappNumber', form.whatsappNumber.trim());
      }
      formData.append('currentCity', form.currentCity.trim() || 'Surat');
      formData.append('currentState', form.currentState.trim() || 'Gujarat');
      formData.append('qualification', form.qualification.trim() || 'Graduate / Pharma');
      formData.append('positionAppliedFor', effectiveJobTitle);
      formData.append('jobTitle', effectiveJobTitle);
      formData.append('department', effectiveDept);

      if (effectiveJobId && /^[0-9a-fA-F]{24}$/.test(effectiveJobId)) {
        formData.append('jobOpeningId', effectiveJobId);
        formData.append('jobId', effectiveJobId);
      }

      formData.append('totalExperience', form.totalExperience);
      formData.append('totalExperienceYears', String(parseInt(form.totalExperience, 10) || 0));

      if (form.currentCompany.trim()) formData.append('currentCompany', form.currentCompany.trim());
      if (form.currentDesignation.trim()) formData.append('currentDesignation', form.currentDesignation.trim());
      if (form.currentCtc.trim()) formData.append('currentCtc', form.currentCtc.trim());
      if (form.expectedCtc.trim()) formData.append('expectedCtc', form.expectedCtc.trim());
      if (form.noticePeriod.trim()) formData.append('noticePeriod', form.noticePeriod.trim());
      if (form.coverNote.trim()) formData.append('coverNote', form.coverNote.trim());

      formData.append('resume', resumeFile!);
      formData.append('consentGiven', 'true');
      formData.append('source', 'WEBSITE_CAREERS');

      await careerService.applyForJob(formData);

      setSubmitSuccess(
        `Your application for "${effectiveJobTitle}" has been received! Our HR team will review your profile and get back to you after shortlisting.`
      );

      setForm({
        fullName: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        whatsappNumber: user?.phone || '',
        currentCity: '',
        currentState: '',
        qualification: 'B.Pharm (State Pharmacy Council Registered)',
        totalExperience: '1-2 Years',
        currentCompany: '',
        currentDesignation: '',
        currentCtc: '',
        expectedCtc: '',
        noticePeriod: '',
        coverNote: '',
      });
      setResumeFile(null);
      setFieldErrors({});
    } catch (err: any) {
      setSubmitError(
        err.message || 'Failed to submit application. Please verify details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppApply = () => {
    const waText = buildCareerWhatsAppMessage({
      jobTitle: targetJob?.title || activeJobTitle || 'General / Future Opportunity',
      department: targetJob?.department || 'Operations & Support',
      fullName: form.fullName.trim() || user?.name || 'Candidate',
      phone: form.phone.trim() || user?.phone || '',
      email: form.email.trim() || user?.email || '',
      currentCity: form.currentCity.trim(),
      currentState: form.currentState.trim(),
      qualification: form.qualification.trim(),
      totalExperience: form.totalExperience,
      currentCompany: form.currentCompany.trim(),
      currentDesignation: form.currentDesignation.trim(),
      expectedCtc: form.expectedCtc.trim(),
      noticePeriod: form.noticePeriod.trim(),
      coverNote: form.coverNote.trim(),
      authUser: user ? {
        name: user.name,
        phone: user.phone,
        email: user.email,
      } : undefined,
    });
    window.open(`https://wa.me/${hrWhatsAppNumber || '919909160190'}?text=${encodeURIComponent(waText)}`, '_blank');
  };

  return (
    <div id="application-form-card" style={{ width: '100%' }}>
      <div
        className="zp-career-form-card"
        style={{ background: '#FFFFFF', borderRadius: '24px', border: '1.5px solid #E2E8F0', padding: 'clamp(22px, 3vw, 30px) clamp(18px, 3vw, 28px)', boxShadow: '0 8px 30px rgba(15, 23, 42, 0.06)', }}>
        {/* Form Header */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <div
              style={{width: '42px', height: '42px', borderRadius: '12px', background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--zp-primary)', }}>
              <FileText size={20} />
            </div>

            <div>
              <h3 style={{ fontSize: '19px', fontWeight: 900, color: '#0F172A', margin: 0, lineHeight: 1.25, }}>
                {targetJob ? 'Apply for this Vacancy' : 'Direct HR Application'}
              </h3>
              <span style={{ fontSize: '11.5px', color: '#10B981', fontWeight: 700 }}>
                ● Direct HR Application Review
              </span>
            </div>
          </div>

          <VerifiedUserBadge user={user} style={{ marginTop: '14px' }} />

          {/* Targeted Job Banner OR Dropdown Selector */}
          {targetJob ? (
            <div
              style={{ background: 'linear-gradient(135deg, #FAF5FF 0%, #F5F3FF 100%)', borderRadius: '12px', padding: '12px 14px', border: '1.5px solid #DDD6FE', marginTop: '12px', }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <Briefcase size={12} />
                <span>Selected Opening:</span>
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#1E1B4B', marginTop: '2px' }}>
                {targetJob.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#64748B', marginTop: '3px' }}>
                <span style={{ fontWeight: 600, color: '#475569' }}>{targetJob.department}</span>
                <span>•</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <MapPin size={11} color="#7C3AED" />
                  {targetJob.location}
                </span>
              </div>
            </div>
          ) : (
            <div
              style={{ background: '#F8FAFC', borderRadius: '10px', padding: '12px', border: '1px solid #E2E8F0', marginTop: '10px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '10px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Position Applied For:
                </label>
                <ThemedSelect
                  value={activeJobId}
                  onChange={(id) => {
                    const match = allPositions.find((j) => j._id === id);
                    const nextTitle = match?.title || (id === 'general-opening' ? 'General / Future Opportunity' : '');
                    setInternalJobId(id);
                    setInternalJobTitle(nextTitle);
                    if (match?.department) setSelectedDepartment(match.department);
                    onJobSelect?.(id, nextTitle);
                  }}
                  options={positionOptions}
                  searchable={true}
                  searchPlaceholder="Type to search department roles..."
                  placeholder="Select position applied for..."
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: 800, color: '#64748B', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Department:
                </label>
                <ThemedSelect
                  value={selectedDepartment}
                  onChange={(dept) => setSelectedDepartment(dept)}
                  options={departmentOptions}
                  placeholder="Select department..."
                />
              </div>
            </div>
          )}
        </div>

        {submitSuccess && (
          <div
            style={{ background: '#ECFDF5', border: '1.5px solid #A7F3D0', color: '#065F46', padding: '16px',  borderRadius: '14px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px', }}>
            <CheckCircle2 size={20} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '14px' }}>Application Submitted Successfully!</div>
              <div style={{ fontSize: '13px', marginTop: '4px', lineHeight: 1.5 }}>
                {submitSuccess}
              </div>
            </div>
          </div>
        )}

        {submitError && (
          <div
            style={{ background: '#FEF2F2', border: '1.5px solid #FECACA', color: '#991B1B', padding: '14px', borderRadius: '12px', display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px', }}>
            <AlertCircle size={18} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '13px' }}>{submitError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Full Legal Name <span style={{ color: '#EF4444' }}>*</span>
            </label>
            <input
              type="text"
              name="fullName"
              placeholder="Enter Your Full Name"
              value={form.fullName}
              onChange={handleChange}
              className="zp-form-input"
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                border: fieldErrors.fullName ? '1.5px solid #EF4444' : '1.5px solid #CBD5E1',
                boxShadow: fieldErrors.fullName ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
            />
            {fieldErrors.fullName && (
              <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, lineHeight: 1.35, marginTop: '4px', display: 'block' }}>
                {fieldErrors.fullName}
              </span>
            )}
          </div>

          {/* Email & Phone Grid */}
          <div className="zp-career-form-grid-2col">
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Email Address <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter Your Email Address"
                value={form.email}
                onChange={handleChange}
                className="zp-form-input"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: fieldErrors.email ? '1.5px solid #EF4444' : '1.5px solid #CBD5E1',
                  boxShadow: fieldErrors.email ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
                  fontSize: '13.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
              {fieldErrors.email && (
                <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, lineHeight: 1.35, marginTop: '4px', display: 'block' }}>
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Mobile / Phone <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter Your 10-Digit Mobile Number"
                value={form.phone}
                onChange={handleChange}
                className="zp-form-input"
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: fieldErrors.phone ? '1.5px solid #EF4444' : '1.5px solid #CBD5E1',
                  boxShadow: fieldErrors.phone ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
                  fontSize: '13.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                }}
              />
              {fieldErrors.phone && (
                <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, lineHeight: 1.35, marginTop: '4px', display: 'block' }}>
                  {fieldErrors.phone}
                </span>
              )}
            </div>
          </div>

          {/* City & State Grid */}
          <div className="zp-career-form-grid-2col">
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Current City
              </label>
              <input
                type="text"
                name="currentCity"
                placeholder="Enter Your Current City"
                value={form.currentCity}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Current State
              </label>
              <input
                type="text"
                name="currentState"
                placeholder="Enter Your Current State"
                value={form.currentState}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Qualification & Experience Grid */}
          <div className="zp-career-form-grid-2col">
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Qualification
              </label>
              <ThemedSelect
                value={form.qualification}
                onChange={(val) => setForm((p) => ({ ...p, qualification: val }))}
                options={qualificationOptions}
                searchable={false}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Total Experience
              </label>
              <ThemedSelect
                value={form.totalExperience}
                onChange={(val) => setForm((p) => ({ ...p, totalExperience: val }))}
                options={experienceOptions}
                searchable={false}
              />
            </div>
          </div>

          {/* Current Company & Designation */}
          <div className="zp-career-form-grid-2col">
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Current Company
              </label>
              <input
                type="text"
                name="currentCompany"
                placeholder="Enter Current Company Name"
                value={form.currentCompany}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Current Role / Title
              </label>
              <input
                type="text"
                name="currentDesignation"
                placeholder="Enter Your Current Role / Title"
                value={form.currentDesignation}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Current CTC & Expected CTC */}
          <div className="zp-career-form-grid-2col">
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Current CTC (₹ LPA)
              </label>
              <input
                type="text"
                name="currentCtc"
                placeholder="e.g. ₹3.5 LPA"
                value={form.currentCtc}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
                Expected CTC (₹ LPA)
              </label>
              <input
                type="text"
                name="expectedCtc"
                placeholder="e.g. ₹4.8 LPA"
                value={form.expectedCtc}
                onChange={handleChange}
                className="zp-form-input"
                style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Short Introduction / Cover Note */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Short Introduction / Cover Note
            </label>
            <textarea
              name="coverNote"
              rows={2}
              placeholder="Introduce yourself and highlight relevant pharmaceutical sales, marketing, operations, accounts, or logistics experience..."
              value={form.coverNote}
              onChange={handleChange}
              className="zp-form-input"
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '13.5px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
            />
          </div>

          {/* Resume Upload Box */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
              Upload Resume (PDF, DOCX) <span style={{ color: '#EF4444' }}>*</span>
            </label>

            {!resumeFile ? (
              <>
                <label
                  style={{
                    border: fieldErrors.resumeFile ? '2px dashed #EF4444' : '2px dashed #CBD5E1',
                    boxShadow: fieldErrors.resumeFile ? '0 0 0 3px rgba(239, 68, 68, 0.12)' : 'none',
                    borderRadius: '12px',
                    padding: '20px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    background: '#F8FAFC',
                    transition: 'all 0.2s ease',
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      setResumeFile(e.dataTransfer.files[0]);
                      setFieldErrors((prev) => ({ ...prev, resumeFile: undefined }));
                    }
                  }}
                >
                  <UploadCloud size={30} color={fieldErrors.resumeFile ? '#EF4444' : '#7C3AED'} style={{ marginBottom: '6px' }} />
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#1E1B4B' }}>
                    Click to Browse or Drag &amp; Drop CV
                  </span>
                  <span style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                    PDF, DOC, DOCX up to 10MB
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
                {fieldErrors.resumeFile && (
                  <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, lineHeight: 1.35, marginTop: '4px', display: 'block' }}>
                    {fieldErrors.resumeFile}
                  </span>
                )}
              </>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#EFF6FF', border: '1.5px solid #BFDBFE', borderRadius: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                  <FileText size={18} color="#2563EB" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E40AF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px' }}>
                    {resumeFile.name}
                  </span>
                  <span style={{ fontSize: '11px', color: '#60A5FA' }}>
                    ({(resumeFile.size / 1024).toFixed(0)} KB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#EF4444', padding: '2px' }}
                  title="Remove File"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Privacy Consent Checkbox */}
          <div style={{ marginTop: '4px' }}>
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', fontSize: '12px', color: '#475569', cursor: 'pointer', lineHeight: 1.45 }}>
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  if (e.target.checked && fieldErrors.consent) {
                    setFieldErrors((prev) => ({ ...prev, consent: undefined }));
                  }
                }}
                style={{ marginTop: '2px', accentColor: '#7C3AED', width: '15px', height: '15px', flexShrink: 0 }}
              />
              <span>
                I consent to Zeal Pharmacure reviewing my career application details and contacting me regarding recruitment opportunities. <span style={{ color: '#EF4444' }}>*</span>
              </span>
            </label>
            {fieldErrors.consent && (
              <span style={{ fontSize: '12px', color: '#DC2626', fontWeight: 500, marginTop: '4px', display: 'block' }}>
                {fieldErrors.consent}
              </span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px', borderRadius: '12px', fontWeight: 800, fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '8px', cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.75 : 1 }}
          >
            <Send size={16} />
            <span>
              {submitting
                ? 'Submitting Application...'
                : targetJob
                ? `Submit Application for ${targetJob.title}`
                : 'Submit Career Application'}
            </span>
          </button>

          {/* Direct WhatsApp HR Button */}
          <button
            type="button"
            onClick={handleWhatsAppApply}
            style={{ width: '100%', padding: '12px', borderRadius: '12px', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px', background: '#25D366', color: '#FFFFFF', border: 'none', cursor: 'pointer', boxShadow: '0 4px 14px rgba(37, 211, 102, 0.25)', boxSizing: 'border-box', transition: 'all 0.2s' }}
          >
            <MessageCircle size={17} />
            <span>Connect with HR on WhatsApp (Verified Login)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
