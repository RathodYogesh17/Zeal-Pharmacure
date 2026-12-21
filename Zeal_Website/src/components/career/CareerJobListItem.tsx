import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight,Sparkles, Building,} from 'lucide-react';
import type { IJobOpening } from '../../types';
import { stripHtmlTags } from '../../utils/pharmaUtils';

export interface CareerJobListItemProps {
  job: IJobOpening;
}

export const CareerJobListItem: React.FC<CareerJobListItemProps> = ({ job }) => {
  const navigate = useNavigate();

  const handleOpenDetail = () => {
    navigate(`/career/${job.slug || job._id}`);
  };

  const getJobTypeLabel = (type: string) => {
    switch (type) {
      case 'FULL_TIME':
        return 'Full Time';
      case 'PART_TIME':
        return 'Part Time';
      case 'CONTRACT':
        return 'Contract';
      case 'INTERNSHIP':
        return 'Internship';
      default:
        return type || 'Full Time';
    }
  };

  const formattedDate = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '29 Sept 2026';

  return (
    <div
      className="zp-career-job-card"
      onClick={handleOpenDetail}
      style={{ background: '#FFFFFF', borderRadius: '16px', border: '1.5px solid #E2E8F0',padding: '20px 24px',boxShadow: '0 2px 6px rgba(15, 23, 42, 0.03)',transition: 'all 0.2s ease',cursor: 'pointer',}}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#C4B5FD';
        e.currentTarget.style.boxShadow = '0 6px 18px rgba(124, 58, 237, 0.08)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#E2E8F0';
        e.currentTarget.style.boxShadow = '0 2px 6px rgba(15, 23, 42, 0.03)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Top Row: Department Badge + Date on Left, Status Badge on Right */}
      <div className="zp-career-job-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '8px', }}>
        <div className="zp-career-job-badges" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Department Pill */}
          <span className="zp-career-job-dept" style={{ background: '#EDE9FE', color: '#7C3AED', padding: '4px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: 700,display: 'inline-flex', alignItems: 'center', gap: '5px',}}>
            {job.department}
          </span>

          {/* Date */}
          <span className="zp-career-job-date" style={{ fontSize: '12px', color: '#94A3B8' }}> Posted: {formattedDate} </span>

          {/* Job Type Pill */}
          <span className="zp-career-job-type" style={{ background: '#F1F5F9', color: '#475569', padding: '3px 8px', borderRadius: '6px', fontSize: '11.5px', fontWeight: 700,}} >
            {getJobTypeLabel(job.jobType)}
          </span>

          {/* Priority Hiring Badge */}
          {job.isFeatured && (
            <span className="zp-career-job-type" style={{background: '#FEF3C7', color: '#B45309', border: '1px solid #FDE68A', padding: '2px 8px', borderRadius: '6px',fontSize: '11px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '4px',}}>
              <Sparkles size={12} />
              <span>Priority Hiring</span>
            </span>
          )}
        </div>

        {/* Status Pill on Right */}
        <span className="zp-career-job-status" style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', padding: '3px 10px', borderRadius: '999px', fontSize: '11.5px', fontWeight: 800,display: 'inline-flex', alignItems: 'center', gap: '6px', }}>
          <span style={{  width: '6px', height: '6px', borderRadius: '50%', background: '#10B981',}}/>
          <span>Open Opening</span>
        </span>
      </div>

      {/* Second Row: Big Bold Title */}
      <h3 className="zp-career-job-title" style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: '0 0 10px 0', transition: 'color 0.15s ease',}}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#7C3AED')}
        onMouseLeave={(e) => (e.currentTarget.style.color = '#0F172A')}
      >
        {job.title}
      </h3>

      {/* Third Row: Inline Details */}
      <div className="zp-career-job-meta" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '18px', fontSize: '13px', color: '#475569', marginBottom: '12px' }}>
        {job.salaryRange && (
          <div>
            <strong style={{ color: '#0F172A' }}>Salary:</strong>{' '}
            <span style={{ color: '#059669', fontWeight: 700 }}>{job.salaryRange}</span>
          </div>
        )}

        <div>
          <strong style={{ color: '#0F172A' }}>Openings:</strong> {job.openingsCount || 1}{' '}
          {(job.openingsCount || 1) === 1 ? 'Vacancy' : 'Vacancies'}
        </div>

        <div>
          <strong style={{ color: '#0F172A' }}>Experience:</strong>{' '}
          {job.experienceRequired || '1 - 3 Years'}
        </div>

        <div>
          <strong style={{ color: '#0F172A' }}>Location:</strong> {job.location || 'Surat, Gujarat'}
        </div>
      </div>

      {/* Job Description & Qualification Preview */}
      {job.description && (
        <p
          className="zp-career-job-desc"
          style={{
            fontSize: '13px',
            color: '#475569',
            lineHeight: 1.55,
            margin: '0 0 12px 0',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {stripHtmlTags(job.description).replace(/\s+/g, ' ')}
        </p>
      )}

      {(job.qualificationRequired || (job.responsibilities && job.responsibilities.length > 0)) && (
        <div className="zp-career-job-tags" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px', fontSize: '12px', color: '#475569' }}>
          {job.qualificationRequired && (
            <span className="zp-career-job-tag" style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', padding: '4px 10px', borderRadius: '8px' }}>
              <strong style={{ color: '#0F172A' }}>Qualification:</strong> {job.qualificationRequired}
            </span>
          )}
          {job.responsibilities &&
            job.responsibilities.slice(0, 3).map((resp, idx) => (
              <span
                key={idx}
                className="zp-career-job-tag"
                style={{ background: '#F5F3FF', border: '1px solid #DDD6FE', color: '#5B21B6', padding: '4px 10px', borderRadius: '8px', fontWeight: 600 }}
              >
                {idx === 0 && <strong style={{ color: '#4C1D95' }}>Key Responsibility: </strong>}
                {resp}
              </span>
            ))}
          {job.responsibilities && job.responsibilities.length > 3 && (
            <span className="zp-career-job-tag" style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', color: '#047857', padding: '4px 10px', borderRadius: '8px', fontWeight: 700 }}>
              +{job.responsibilities.length - 3} more responsibilities
            </span>
          )}
        </div>
      )}

      {/* Bottom Row / Actions */}
      <div className="zp-career-job-footer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', paddingTop: '12px', borderTop: '1px solid #F1F5F9' }}>
        <div className="zp-career-job-org" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#64748B' }}>
          <Building size={14} color="#7C3AED" style={{ flexShrink: 0 }} />
          <span>Zeal Pharmacure • {job.department || 'Surat Operations'}</span>
        </div>

        <button
          type="button"
          className="zp-career-job-apply-btn"
          onClick={(e) => { e.stopPropagation(); handleOpenDetail(); }}
          style={{ fontSize: '12.5px', padding: '8px 18px', borderRadius: '8px', background: 'linear-gradient(135deg, #7C3AED 0%, #7C3AED 100%)', color: '#FFFFFF', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: '0 3px 10px rgba(124, 58, 237, 0.24)', transition: 'all 0.15s ease' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 5px 14px rgba(124, 58, 237, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 3px 10px rgba(124, 58, 237, 0.24)';
          }}
        >
          <span>Apply Now</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
