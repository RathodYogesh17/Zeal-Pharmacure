import React from 'react';
import { Target, Eye } from 'lucide-react';
import { SectionHeader } from '../common';

export interface AboutMissionVisionProps {
  mission?: string;
  vision?: string;
}

export const AboutMissionVision: React.FC<AboutMissionVisionProps> = ({ mission, vision }) => {
  const recommendedMission = 'To provide high-quality, affordable and clinically reliable pharmaceutical formulations while building trusted relationships with doctors, healthcare professionals and distribution partners through ethical business practices.';
  const recommendedVision = 'To become a trusted pharmaceutical marketing and distribution company across India, recognized for quality formulations, reliable supply chains, strong stockist partnerships and excellence in healthcare distribution.';
  const missionText = !mission || /clinically efficacious allopathic|every Indian district/i.test(mission)
    ? recommendedMission
    : mission;
  const visionText = !vision || /all 28 indian states|benchmark stockists distribution/i.test(vision)
    ? recommendedVision
    : vision;

  return (
    <section className="zp-about-mission-section">
      <div className="container zp-about-mission-container">
        <SectionHeader
          badge="Our Mission & Vision"
          badgeIcon={<Target size={13} />}
          title="Our Commitment to Quality Healthcare"
          subtitle="Guided by quality, trust and responsible business practices."
          centered={true}
          className="zp-about-mission-heading"
        />

        <div className="zp-about-mission-grid">
          {/* Mission Card */}
          <div className="zp-about-mission-card zp-about-mission-card-purple">
            <div className="zp-about-mission-icon zp-about-mission-icon-purple">
              <Target size={23} strokeWidth={2.1} />
            </div>
            <h3>
              Our Mission
            </h3>
            <p>
              {missionText}
            </p>
          </div>

          {/* Vision Card */}
          <div className="zp-about-mission-card zp-about-mission-card-green">
            <div className="zp-about-mission-icon zp-about-mission-icon-green">
              <Eye size={23} strokeWidth={2.1} />
            </div>
            <h3>
              Our Vision
            </h3>
            <p>
              {visionText}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
