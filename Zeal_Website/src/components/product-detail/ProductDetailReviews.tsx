import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  Send,
  ShieldCheck,
  Lock,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Building2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { IProduct, IProductReview } from '../../types';
import { productService } from '../../api/productService';
import { useAuth } from '../../context/AuthContext';
import { useEnquiryAuth } from '../../context/EnquiryAuthContext';
import { VerifiedUserBadge } from '../common/VerifiedUserBadge';

interface ProductDetailReviewsProps {
  product: IProduct;
  onRatingUpdated?: (averageRating: number, totalReviews: number) => void;
  onRequestWholesale?: () => void;
}

const REVIEWER_ROLES = [
  'Doctor / Physician',
  'Authorized Stockist',
  'Chemist / Pharmacy',
  'Healthcare Buyer',
];

const EMPTY_DISTRIBUTION: Record<1 | 2 | 3 | 4 | 5, number> = {
  5: 0,
  4: 0,
  3: 0,
  2: 0,
  1: 0,
};

export const ProductDetailReviews: React.FC<ProductDetailReviewsProps> = ({
  product,
  onRatingUpdated,
  onRequestWholesale,
}) => {
  const { user, isAuthenticated } = useAuth();
  const { requireAuth } = useEnquiryAuth();

  const [reviews, setReviews] = useState<IProductReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [averageRating, setAverageRating] = useState<number>(product.averageRating || 0);
  const [totalReviews, setTotalReviews] = useState<number>(product.totalReviews || 0);
  const [distribution, setDistribution] = useState<Record<1 | 2 | 3 | 4 | 5, number>>(EMPTY_DISTRIBUTION);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Expandable Write-a-Review panel (collapsed by default on Desktop & Mobile for balanced layout)
  const [isFormExpanded, setIsFormExpanded] = useState<boolean>(false);

  // Form states
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewerName, setReviewerName] = useState<string>(user?.name || '');
  const [reviewerRole, setReviewerRole] = useState<string>(REVIEWER_ROLES[0]);
  const [clinicOrFirm, setClinicOrFirm] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<string>('');
  const [submitError, setSubmitError] = useState<string>('');

  useEffect(() => {
    if (user?.name) {
      setReviewerName((prev) => prev || user.name);
    }
  }, [user]);

  const productKey = product._id || product.slug;

  const fetchReviews = useCallback(
    async (targetPage = 1, append = false, filterStar: number | null = starFilter) => {
      if (!productKey) return;
      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoadingReviews(true);
        }

        const data = await productService.getProductReviews(productKey, {
          page: targetPage,
          limit: 6,
          rating: filterStar || undefined,
        });

        setReviews((prev) => (append ? [...prev, ...(data.reviews || [])] : data.reviews || []));
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
        setDistribution(data.distribution || EMPTY_DISTRIBUTION);
        setPage(data.page || targetPage);
        setTotalPages(data.totalPages || 0);
      } catch {
        if (!append) {
          setReviews([]);
        }
      } finally {
        setLoadingReviews(false);
        setLoadingMore(false);
      }
    },
    [productKey, starFilter]
  );

  useEffect(() => {
    setAverageRating(product.averageRating || 0);
    setTotalReviews(product.totalReviews || 0);
    setStarFilter(null);
    setSubmitSuccess('');
    setSubmitError('');
    fetchReviews(1, false, null);
  }, [product._id, product.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFilterChange = (nextStar: number | null) => {
    const resolved = starFilter === nextStar ? null : nextStar;
    setStarFilter(resolved);
    fetchReviews(1, false, resolved);
  };

  const userAlreadyReviewed = Boolean(
    isAuthenticated &&
      user?._id &&
      reviews.some((rev) => rev.createdBy && String(rev.createdBy) === String(user._id))
  );

  const handleRequireLoginToReview = () => {
    requireAuth(
      () => {
        setIsFormExpanded(true);
      },
      {
        title: 'Sign In to Write a Review',
        subtitle:
          'Only verified accounts logged in with a registered email can submit product reviews on Zeal Pharmacure.',
        source: 'Product Review',
      }
    );
  };

  const handleStarPick = (val: number) => {
    if (!isAuthenticated) {
      setRating(val);
      handleRequireLoginToReview();
      return;
    }
    setRating(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productKey || submitting) return;

    if (!isAuthenticated || !user?.email) {
      handleRequireLoginToReview();
      return;
    }

    const cleanName = reviewerName.trim() || user.name || '';
    const cleanComment = comment.trim();

    if (cleanName.length < 2) {
      setSubmitError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (cleanComment.length < 5) {
      setSubmitError('Please write at least 5 characters in your review feedback.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const res = await productService.submitReview(productKey, {
        reviewerName: cleanName,
        reviewerRole,
        reviewerDesignation: clinicOrFirm.trim() || undefined,
        rating,
        title: title.trim() || undefined,
        comment: cleanComment,
        city: city.trim() || undefined,
      });

      const createdReview = res?.review || ((res as any)?._id ? (res as unknown as IProductReview) : null);
      const isPendingModeration = createdReview?.isApproved === false;

      if (createdReview && !isPendingModeration) {
        setReviews((prev) => [createdReview, ...prev.filter((r) => r._id !== createdReview._id)]);
      } else {
        fetchReviews(1, false, null);
      }

      if (typeof res?.averageRating === 'number') {
        setAverageRating(res.averageRating);
      }
      if (typeof res?.totalReviews === 'number') {
        setTotalReviews(res.totalReviews);
      }
      if (res?.distribution) {
        setDistribution(res.distribution);
      }
      if (onRatingUpdated && typeof res?.averageRating === 'number' && typeof res?.totalReviews === 'number') {
        onRatingUpdated(res.averageRating, res.totalReviews);
      }

      setSubmitSuccess(
        isPendingModeration
          ? 'Thank you! Your review has been submitted and will appear once approved in the Admin Panel.'
          : 'Thank you! Your review has been published under your verified account.'
      );
      setTitle('');
      setComment('');
      setClinicOrFirm('');
      setCity('');
      setRating(5);
      setStarFilter(null);
    } catch (err: any) {
      setSubmitError(err?.message || 'Unable to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="product-reviews-section" className="zp-reviews-section">
      {/* Header Row */}
      <div className="zp-reviews-header">
        <div>
          <div className="zp-reviews-eyebrow">
            <MessageSquare size={13} />
            <span>Doctor, Stockist &amp; Buyer Feedback</span>
          </div>
          <h2 className="zp-reviews-title">
            Customer &amp; Clinical Reviews for {product.name}
          </h2>
          <p className="zp-reviews-subtitle">
            Real feedback from verified signed-in doctors, stockists, chemists, and healthcare partners.
          </p>
        </div>

        <div className="zp-reviews-auth-note">
          <Lock size={13} />
          <span>Verified Email Login Required</span>
        </div>
      </div>

      {/* Main 2-Column Body: Left Summary & Form | Right Approved Reviews Feed */}
      <div className="zp-reviews-grid">
        {/* LEFT COLUMN: Summary + Login-Gated Review Submission Form */}
        <div className="zp-reviews-left-col">
          {/* Rating Summary Card */}
          <div className="zp-reviews-summary-card">
            <div className="zp-reviews-score-row">
              <div>
                <div className="zp-reviews-score-big">
                  {totalReviews > 0 ? averageRating.toFixed(1) : '—'}
                  <span>/ 5.0</span>
                </div>
                <div className="zp-reviews-stars-row" aria-label={`Average rating ${averageRating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      fill={totalReviews > 0 && s <= Math.round(averageRating) ? '#F59E0B' : 'none'}
                      color={totalReviews > 0 && s <= Math.round(averageRating) ? '#F59E0B' : '#CBD5E1'}
                    />
                  ))}
                </div>
                <div className="zp-reviews-count-text">
                  {totalReviews > 0
                    ? `Based on ${totalReviews} verified review${totalReviews === 1 ? '' : 's'}`
                    : 'No reviews submitted yet'}
                </div>
              </div>

              <button
                type="button"
                className="zp-reviews-write-toggle-btn"
                onClick={() => {
                  if (!isAuthenticated) {
                    handleRequireLoginToReview();
                  } else {
                    setIsFormExpanded((prev) => !prev);
                  }
                }}
              >
                <Star size={14} fill="#FFFFFF" color="#FFFFFF" />
                <span>{isFormExpanded && isAuthenticated ? 'Close Form' : 'Write a Review'}</span>
                {isAuthenticated && (isFormExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>
            </div>

            {/* 5-to-1 Star Distribution Bars */}
            <div className="zp-reviews-bars">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const count = distribution[star] || 0;
                const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                const isSelected = starFilter === star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleFilterChange(star)}
                    className={`zp-review-bar-row ${isSelected ? 'is-selected' : ''}`}
                    title={`Filter by ${star} star reviews`}
                  >
                    <span className="zp-review-bar-label">
                      {star} <Star size={11} fill="#F59E0B" color="#F59E0B" />
                    </span>
                    <span className="zp-review-bar-track">
                      <span className="zp-review-bar-fill" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="zp-review-bar-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review Submission Form Card (Always visible on Desktop, Expandable on Mobile) */}
          <div className={`zp-reviews-form-card ${isFormExpanded ? 'is-expanded' : ''}`}>
            <h3 className="zp-reviews-form-heading">
              <Send size={15} color="#7C3AED" />
              <span>Share Your Product Experience</span>
            </h3>

            {!isAuthenticated || !user?.email ? (
              <div className="zp-reviews-login-gate">
                <div className="zp-reviews-login-icon">
                  <Lock size={20} color="#7C3AED" />
                </div>
                <div className="zp-reviews-login-title">Sign In with Your Email to Review</div>
                <p className="zp-reviews-login-desc">
                  To keep feedback authentic, only signed-in accounts with a registered email can submit a rating or review.
                </p>

                {/* Preview Stars (clicking opens login modal) */}
                <div className="zp-reviews-star-picker" style={{ justifyContent: 'center', marginBottom: '12px' }}>
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => handleStarPick(starVal)}
                      aria-label={`Rate ${starVal} stars`}
                      className="zp-star-pick-btn"
                    >
                      <Star size={24} fill="#F59E0B" color="#F59E0B" />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleRequireLoginToReview}
                  className="btn btn-primary zp-reviews-signin-btn"
                >
                  <ShieldCheck size={16} />
                  <span>Sign In / Register to Review</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="zp-reviews-form">
                <VerifiedUserBadge
                  user={user}
                  compact
                  noteText="Review will be published under your verified profile"
                  style={{ marginBottom: '12px' }}
                />

                {submitSuccess && (
                  <div className="zp-review-alert is-success">
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span>{submitSuccess}</span>
                  </div>
                )}

                {submitError && (
                  <div className="zp-review-alert is-error">
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span>{submitError}</span>
                  </div>
                )}

                {userAlreadyReviewed && !submitSuccess ? (
                  <div className="zp-review-alert is-info">
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                    <span>
                      You have already submitted a review for <strong>{product.name}</strong> using{' '}
                      <strong>{user.email}</strong>.
                    </span>
                  </div>
                ) : (
                  <>
                    {/* 1-5 Star Selector */}
                    <div className="zp-review-field">
                      <label className="zp-review-label">Your Rating *</label>
                      <div className="zp-reviews-star-picker">
                        {[1, 2, 3, 4, 5].map((starVal) => {
                          const filled = (hoverRating !== null ? hoverRating : rating) >= starVal;
                          return (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => handleStarPick(starVal)}
                              onMouseEnter={() => setHoverRating(starVal)}
                              onMouseLeave={() => setHoverRating(null)}
                              aria-label={`Select ${starVal} stars`}
                              className="zp-star-pick-btn"
                            >
                              <Star
                                size={24}
                                fill={filled ? '#F59E0B' : 'none'}
                                color={filled ? '#F59E0B' : '#CBD5E1'}
                              />
                            </button>
                          );
                        })}
                        <span className="zp-review-rating-text">
                          {hoverRating !== null ? hoverRating : rating} / 5
                        </span>
                      </div>
                    </div>

                    {/* Profile Role Selector */}
                    <div className="zp-review-field">
                      <label className="zp-review-label">Your Role</label>
                      <div className="zp-review-role-pills">
                        {REVIEWER_ROLES.map((roleOpt) => (
                          <button
                            key={roleOpt}
                            type="button"
                            onClick={() => setReviewerRole(roleOpt)}
                            className={`zp-review-role-pill ${reviewerRole === roleOpt ? 'is-active' : ''}`}
                          >
                            {roleOpt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Display Name */}
                    <div className="zp-review-field">
                      <label className="zp-review-label" htmlFor="zp-rev-name">
                        Full Name *
                      </label>
                      <input
                        id="zp-rev-name"
                        type="text"
                        required
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        placeholder="Enter Your Full Name"
                        className="zp-review-input"
                      />
                    </div>

                    {/* Clinic/Agency & City */}
                    <div className="zp-review-2col">
                      <div className="zp-review-field">
                        <label className="zp-review-label" htmlFor="zp-rev-clinic">
                          Clinic / Agency
                        </label>
                        <input
                          id="zp-rev-clinic"
                          type="text"
                          value={clinicOrFirm}
                          onChange={(e) => setClinicOrFirm(e.target.value)}
                          placeholder="Clinic / Store Name"
                          className="zp-review-input"
                        />
                      </div>

                      <div className="zp-review-field">
                        <label className="zp-review-label" htmlFor="zp-rev-city">
                          City
                        </label>
                        <input
                          id="zp-rev-city"
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Enter Your City"
                          className="zp-review-input"
                        />
                      </div>
                    </div>

                    {/* Headline */}
                    <div className="zp-review-field">
                      <label className="zp-review-label" htmlFor="zp-rev-title">
                        Review Headline (Optional)
                      </label>
                      <input
                        id="zp-rev-title"
                        type="text"
                        maxLength={120}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Consistent quality and fast dispatch"
                        className="zp-review-input"
                      />
                    </div>

                    {/* Review Comment */}
                    <div className="zp-review-field">
                      <label className="zp-review-label" htmlFor="zp-rev-comment">
                        Your Review *
                      </label>
                      <textarea
                        id="zp-rev-comment"
                        required
                        rows={3}
                        maxLength={1500}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share clinical efficacy, packaging quality, or supply feedback..."
                        className="zp-review-textarea"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary zp-reviews-submit-btn"
                    >
                      <Send size={15} />
                      <span>{submitting ? 'Publishing Review...' : 'Publish Verified Review'}</span>
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Approved Reviews List */}
        <div className="zp-reviews-right-col">
          {/* Star Filter Chips */}
          <div className="zp-reviews-filter-row">
            <button
              type="button"
              onClick={() => handleFilterChange(null)}
              className={`zp-reviews-filter-chip ${starFilter === null ? 'is-active' : ''}`}
            >
              All ({totalReviews})
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleFilterChange(s)}
                className={`zp-reviews-filter-chip ${starFilter === s ? 'is-active' : ''}`}
              >
                {s}★ ({distribution[s as 1 | 2 | 3 | 4 | 5] || 0})
              </button>
            ))}
          </div>

          {loadingReviews ? (
            <div className="zp-reviews-empty-card">
              <p style={{ margin: 0, color: '#64748B', fontWeight: 600 }}>Loading verified reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="zp-reviews-empty-card">
              <div className="zp-reviews-empty-icon">
                <Star size={26} color="#7C3AED" />
              </div>
              <h4 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
                {starFilter
                  ? `No ${starFilter}-star reviews yet`
                  : `Be the first to review ${product.name}`}
              </h4>
              <p style={{ margin: '0 0 14px', fontSize: '13.5px', color: '#64748B', maxWidth: '420px' }}>
                {starFilter
                  ? 'Try switching the rating filter above to view all verified product feedback.'
                  : 'Verified doctors, authorized stockists, and buyers can share product feedback using their registered email.'}
              </p>
              {starFilter ? (
                <button
                  type="button"
                  onClick={() => handleFilterChange(null)}
                  className="btn btn-secondary btn-sm"
                >
                  Show All Reviews
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) {
                      handleRequireLoginToReview();
                    } else {
                      setIsFormExpanded(true);
                    }
                  }}
                  className="btn btn-primary btn-sm"
                >
                  Write First Review
                </button>
              )}
            </div>
          ) : (
            <div className="zp-reviews-list">
              {reviews.map((rev) => {
                const initial = rev.reviewerName ? rev.reviewerName.trim().charAt(0).toUpperCase() : 'U';
                const formattedDate = rev.createdAt
                  ? new Date(rev.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <article key={rev._id} className="zp-review-card">
                    <div className="zp-review-card-top">
                      <div className="zp-review-author-wrap">
                        <div className="zp-review-avatar" aria-hidden="true">
                          {initial}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="zp-review-author-name-row">
                            <strong className="zp-review-author-name">{rev.reviewerName}</strong>
                            {rev.isVerified && (
                              <span className="zp-review-verified-pill" title="Submitted by verified email account">
                                <ShieldCheck size={11} />
                                <span>Verified Account</span>
                              </span>
                            )}
                          </div>

                          <div className="zp-review-author-meta">
                            {rev.reviewerRole && <span>{rev.reviewerRole}</span>}
                            {rev.reviewerDesignation && (
                              <span className="zp-review-meta-item">
                                <Building2 size={11} />
                                <span>{rev.reviewerDesignation}</span>
                              </span>
                            )}
                            {rev.city && (
                              <span className="zp-review-meta-item">
                                <MapPin size={11} />
                                <span>{rev.city}{rev.state ? `, ${rev.state}` : ''}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="zp-review-rating-date">
                        <div className="zp-review-card-stars" aria-label={`${rev.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={13}
                              fill={s <= rev.rating ? '#F59E0B' : 'none'}
                              color={s <= rev.rating ? '#F59E0B' : '#CBD5E1'}
                            />
                          ))}
                        </div>
                        {formattedDate && <span className="zp-review-date">{formattedDate}</span>}
                      </div>
                    </div>

                    {rev.title && <h4 className="zp-review-card-title">{rev.title}</h4>}
                    <p className="zp-review-card-body">{rev.comment}</p>

                    {rev.adminReply && rev.adminReply.trim() && (
                      <div className="zp-review-admin-reply">
                        <div className="zp-review-admin-reply-label">
                          <ShieldCheck size={12} />
                          <span>Response from Zeal Pharmacure</span>
                        </div>
                        <p>{rev.adminReply}</p>
                      </div>
                    )}
                  </article>
                );
              })}

              {page < totalPages && (
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => fetchReviews(page + 1, true, starFilter)}
                  className="btn btn-secondary zp-reviews-loadmore-btn"
                >
                  {loadingMore ? 'Loading more...' : 'Load More Reviews'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {onRequestWholesale && (
        <div className="zp-reviews-wholesale-cta">
          <span>
            Planning wholesale or authorized stockist supply of <strong>{product.name}</strong>?
          </span>
          <button
            type="button"
            onClick={onRequestWholesale}
            className="btn btn-primary btn-sm"
          >
            <Send size={13} />
            <span>Request Wholesale Quote</span>
          </button>
        </div>
      )}
    </section>
  );
};
