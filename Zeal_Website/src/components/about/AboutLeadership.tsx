import React from 'react';
import { Quote, Award } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { getMediaUrl } from '../../utils/mediaUtils';

export interface AboutLeadershipProps {
  directorMessage?: string;
  directorName?: string;
  directorTitle?: string;
}

const DEFAULT_LEADERSHIP_MESSAGE =
  'At Zeal Pharmacure, we are committed to making quality-focused pharmaceutical products accessible through a reliable distribution network. We believe in building long-term partnerships with stockists and distributors through consistent product quality, dependable supply and ethical business practices. Together, we aim to grow while contributing to better healthcare accessibility.';

export const AboutLeadership: React.FC<AboutLeadershipProps> = ({
  directorMessage,
  directorName,
  directorTitle,
}) => {
  const { about } = useSiteSettings();
  const cmsImage = (about as any)?.leadershipImage;
  const isLegacyFakeMeetingImg =
    typeof cmsImage === 'string' && cmsImage.includes('banner_franchise_meeting');
  const leadershipImg =
    !cmsImage || isLegacyFakeMeetingImg
      ? '/banners/zeal_leadership_meeting.jpg'
      : getMediaUrl(cmsImage, '/banners/zeal_leadership_meeting.jpg');

  const isLegacyMessage =
    !directorMessage ||
    /quality is never an accident|monopoly-backed|central surat hub/i.test(directorMessage);
  const resolvedMessage = isLegacyMessage ? DEFAULT_LEADERSHIP_MESSAGE : directorMessage;

  const isLegacyName =
    !directorName ||
    /board of (executive )?directors/i.test(directorName);
  const resolvedHeading = isLegacyName ? 'Leadership Team' : directorName;

  const isLegacyTitle =
    !directorTitle ||
    /managing directorate|executive leadership/i.test(directorTitle);
  const resolvedCompany = isLegacyTitle ? 'Zeal Pharmacure' : directorTitle;

  return (
    <section className="zp-about-leadership-section">
      <div className="container">
        <div className="zp-about-leadership-card">
          {/* Left Column: Leadership Message */}
          <div className="zp-about-leadership-copy">
            <div className="zp-about-leadership-badge">
              <Quote size={13} />
              <span>LEADERSHIP PERSPECTIVE</span>
            </div>

            <h3 className="zp-about-leadership-title">
              A Message from Our Leadership
            </h3>

            <div className="zp-about-leadership-quote">
              {isLegacyMessage ? (
                <p>{resolvedMessage}</p>
              ) : (
                <div dangerouslySetInnerHTML={{ __html: resolvedMessage }} />
              )}
            </div>

            <div className="zp-about-leadership-meta">
              <div className="zp-about-leadership-role">{resolvedHeading}</div>
              <div className="zp-about-leadership-company">{resolvedCompany}</div>
              <div className="zp-about-leadership-support">
                Quality-Focused Manufacturing Partnerships &bull; Surat-Based Operations
              </div>
            </div>
          </div>

          {/* Right Column: Corporate Leadership Meeting Image & Caption */}
          <div className="zp-about-leadership-media">
            <div className="zp-about-leadership-frame">
              <img
                src={leadershipImg}
                alt="Zeal Pharmacure corporate pharmaceutical leadership meeting"
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/banners/zeal_leadership_meeting.jpg';
                }}
              />
            </div>

            <div className="zp-about-leadership-caption">
              <Award size={18} style={{ color: 'var(--zp-primary, #7C3AED)', flexShrink: 0 }} />
              <span>
                Building trusted stockist partnerships through quality-focused pharmaceutical products and reliable supply.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
