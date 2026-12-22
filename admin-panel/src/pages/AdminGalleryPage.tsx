import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  UploadCloud,
  Search,
  Trash2,
  Copy,
  Check,
  Eye,
  Folder,
  Layers,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Users,
  RefreshCw,
  Tag,
  ArrowRight,
  CheckSquare,
  Square,
} from 'lucide-react';
import {
  useGalleryImagesQuery,
  useUploadGalleryImagesMutation,
  useDeleteGalleryImageMutation,
  useBatchDeleteGalleryImagesMutation,
} from '../hooks/queries/useGalleryQuery';
import { galleryService, type IMediaItem } from '../api/galleryService';
import { Button, Modal, Badge, ThemeSelect, ZealLoader, TablePagination } from '../components/common';

export const AdminGalleryPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const [selectedTagForUpload, setSelectedTagForUpload] = useState<string>('PRODUCT');
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Multi-select bulk state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);

  // Auto-organize and moving state
  const [organizing, setOrganizing] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Batch upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [autoUpload, setAutoUpload] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Preview modal state
  const [previewMedia, setPreviewMedia] = useState<IMediaItem | null>(null);

  // Delete modal state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: galleryData, isLoading, refetch } = useGalleryImagesQuery({
    tag: activeFilter,
    search: searchQuery,
    page: currentPage,
    limit: pageSize,
  });

  const uploadMutation = useUploadGalleryImagesMutation();
  const deleteMutation = useDeleteGalleryImageMutation();
  const batchDeleteMutation = useBatchDeleteGalleryImagesMutation();

  const doUpload = async (files: File[], tag: string = selectedTagForUpload) => {
    if (!files || files.length === 0) return;

    try {
      setUploadError('');
      setUploadSuccess(`Uploading ${files.length} asset(s) to ${tag}... Please wait.`);
      const uploaded = await uploadMutation.mutateAsync({
        files,
        tag,
      });

      setUploadSuccess(`Successfully uploaded ${uploaded.length} image(s) to ${tag}!`);
      setFilesToUpload([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTimeout(() => setUploadSuccess(''), 4000);
      refetch();
    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload images. Please check that images are under 30MB.');
      setUploadSuccess('');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = Array.from(e.target.files);
      setFilesToUpload(selected);
      setUploadError('');
      if (autoUpload) {
        doUpload(selected, selectedTagForUpload);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const dropped = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
      if (dropped.length > 0) {
        setFilesToUpload(dropped);
        setUploadError('');
        if (autoUpload) {
          doUpload(dropped, selectedTagForUpload);
        }
      }
    }
  };

  const handleUpload = () => {
    if (filesToUpload.length === 0) {
      setUploadError('Please choose at least one image to upload.');
      return;
    }
    doUpload(filesToUpload, selectedTagForUpload);
  };

  const handleCopyLink = (item: IMediaItem) => {
    const fullUrl = galleryService.formatUrl(item.url);
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(item._id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await deleteMutation.mutateAsync(deletingId);
      showToast('✅ Media asset deleted successfully!');
      setDeletingId(null);
      refetch();
    } catch (err: any) {
      showToast(`❌ Failed to delete media: ${err.message || 'Server error'}`);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllVisible = () => {
    const visibleIds = (galleryData?.items || []).map((i) => i._id);
    setSelectedIds(visibleIds);
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  const handleBatchDeleteConfirm = async () => {
    if (selectedIds.length === 0) return;
    setIsBatchDeleting(true);
    try {
      await batchDeleteMutation.mutateAsync(selectedIds);
      showToast(`✅ Successfully deleted ${selectedIds.length} media asset(s)!`);
      setSelectedIds([]);
      setIsBulkDeleteModalOpen(false);
      refetch();
    } catch (err: any) {
      showToast(`❌ Failed to delete assets: ${err.message || 'Server error'}`);
    } finally {
      setIsBatchDeleting(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4500);
  };

  const handleAutoOrganize = async () => {
    setOrganizing(true);
    try {
      const res = await galleryService.autoOrganize();
      showToast(
        `✅ Organized ${res.totalUpdated} assets (${res.profileCount} staff profiles, ${res.productCount} formulations, ${res.logoCount} logos, ${res.bannerCount} banners sorted into proper categories)!`
      );
      refetch();
    } catch (err: any) {
      showToast(`❌ Failed to auto-organize: ${err.message || 'Server error'}`);
    } finally {
      setOrganizing(false);
    }
  };

  const handleMoveCategory = async (itemId: string, newFolder: string) => {
    setMovingId(itemId);
    try {
      await galleryService.updateImage(itemId, { folder: newFolder, tag: newFolder });
      showToast(`✅ Successfully moved image to ${newFolder}!`);
      refetch();
    } catch (err: any) {
      showToast(`❌ Failed to move image: ${err.message || 'Server error'}`);
    } finally {
      setMovingId(null);
    }
  };

  const getCategoryMeta = (tagOrFolder?: string) => {
    const key = (tagOrFolder || 'PRODUCT').toUpperCase();
    switch (key) {
      case 'PRODUCT':
        return { label: 'Product Formulation', color: '#6828DC', bg: '#F5F3FF', border: '#DDD6FE' };
      case 'PROFILE':
      case 'STAFF':
        return { label: 'Staff Profile Photo', color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE' };
      case 'LOGO':
      case 'BRANDING':
        return { label: 'Company Logo', color: '#059669', bg: '#ECFDF5', border: '#A7F3D0' };
      case 'BANNER':
      case 'CMS':
      case 'HERO':
        return { label: 'Website Banner', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' };
      default:
        return { label: 'Other Asset', color: '#475569', bg: '#F1F5F9', border: '#E2E8F0' };
    }
  };

  const filterTabs = [
    { id: 'ALL', label: 'All Media Assets' },
    { id: 'PRODUCT', label: 'Product Formulations' },
    { id: 'PROFILE', label: 'Staff Profile Photos' },
    { id: 'LOGO', label: 'Logos & Branding' },
    { id: 'BANNER', label: 'Banners & CMS' },
    { id: 'OTHER', label: 'Other Visual Aids' },
  ];

  // Quick stats from backend category breakdown
  const allItems = galleryData?.items || [];
  const totalAssetsCount = galleryData?.categoryCounts?.total ?? (galleryData?.pagination?.total || allItems.length);
  const productCount = galleryData?.categoryCounts?.product ?? allItems.filter(i => (i.tag || i.folder) === 'PRODUCT').length;
  const profileCount = galleryData?.categoryCounts?.profile ?? allItems.filter(i => (i.tag || i.folder) === 'PROFILE' || (i.tag || i.folder) === 'STAFF').length;
  const logoCount = galleryData?.categoryCounts?.logo ?? allItems.filter(i => (i.tag || i.folder) === 'LOGO' || (i.tag || i.folder) === 'BRANDING').length;
  const bannerCount = galleryData?.categoryCounts?.banner ?? allItems.filter(i => (i.tag || i.folder) === 'BANNER' || (i.tag || i.folder) === 'CMS' || (i.tag || i.folder) === 'HERO').length;

  return (
    <div style={{ maxWidth: '100%', overflowX: 'hidden' }}>
      {/* Toast Feedback Notification Banner */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          zIndex: 9999,
          background: '#0F172A',
          color: '#FFFFFF',
          padding: '14px 22px',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
          fontSize: '13.5px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          border: '1.5px solid #334155',
          animation: 'fadeIn 0.2s ease-out',
        }}>
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '0 4px', fontSize: '16px' }}
          >
            ×
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="page-header">
        <div>
          <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '4px' }}>
            Media &amp; Assets &gt; <strong style={{ color: '#0F172A' }}>Gallery Manager</strong>
          </div>
          <h1 className="admin-page-title">Media Gallery &amp; Asset Central</h1>
          <p className="admin-page-subtitle">
            Upload, categorize, and organize product packaging, staff avatars, company logos, and website banners
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAutoOrganize}
            disabled={organizing}
            style={{
              background: '#F5F3FF',
              color: '#6828DC',
              borderColor: '#DDD6FE',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
            }}
            title="Automatically scan and move staff profile photos, product images, logos, and banners into their right positions"
          >
            <Sparkles size={15} />
            <span>{organizing ? 'Organizing Assets...' : 'Auto-Organize All Media'}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} />
            <span>Refresh Assets</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards - 5 Categories Breakdown */}
      <div className="admin-mobile-2col admin-stats-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
        gap: '14px',
        marginBottom: '24px',
      }}>
        {/* Card 1: Total */}
        <div className="admin-stat-card" style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          padding: '16px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div className="admin-stat-icon" style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: '#F1F5F9',
            color: '#475569',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <ImageIcon size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-stat-val" style={{ fontSize: '20px', fontWeight: 800, color: '#0F172A' }}>
              {totalAssetsCount}
            </div>
            <div className="admin-stat-label" style={{ fontSize: '12px', color: '#64748B' }}>Total Assets</div>
          </div>
        </div>

        {/* Card 2: Products */}
        <div className="admin-stat-card" style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          padding: '16px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div className="admin-stat-icon" style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: '#F5F3FF',
            color: '#6828DC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Layers size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-stat-val" style={{ fontSize: '20px', fontWeight: 800, color: '#6828DC' }}>
              {productCount}
            </div>
            <div className="admin-stat-label" style={{ fontSize: '12px', color: '#64748B' }}>Product Images</div>
          </div>
        </div>

        {/* Card 3: Staff & Profiles */}
        <div className="admin-stat-card" style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          padding: '16px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div className="admin-stat-icon" style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: '#EFF6FF',
            color: '#2563EB',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Users size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-stat-val" style={{ fontSize: '20px', fontWeight: 800, color: '#2563EB' }}>
              {profileCount}
            </div>
            <div className="admin-stat-label" style={{ fontSize: '12px', color: '#64748B' }}>Staff Profiles</div>
          </div>
        </div>

        {/* Card 4: Logos & Branding */}
        <div className="admin-stat-card" style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          padding: '16px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div className="admin-stat-icon" style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: '#ECFDF5',
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Sparkles size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-stat-val" style={{ fontSize: '20px', fontWeight: 800, color: '#059669' }}>
              {logoCount}
            </div>
            <div className="admin-stat-label" style={{ fontSize: '12px', color: '#64748B' }}>Company Logos</div>
          </div>
        </div>

        {/* Card 5: Banners & CMS */}
        <div className="admin-stat-card" style={{
          background: '#FFFFFF',
          borderRadius: '14px',
          padding: '16px 18px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div className="admin-stat-icon" style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: '#FFFBEB',
            color: '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Folder size={20} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="admin-stat-val" style={{ fontSize: '20px', fontWeight: 800, color: '#D97706' }}>
              {bannerCount}
            </div>
            <div className="admin-stat-label" style={{ fontSize: '12px', color: '#64748B' }}>Website Banners</div>
          </div>
        </div>
      </div>

      {/* Upload Box Card */}
      <div className="admin-card" style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        border: '1.5px solid #E2E8F0',
        padding: '24px',
        marginBottom: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '14px',
          flexWrap: 'wrap',
          gap: '10px',
          minWidth: 0,
        }}>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
              Upload New Pharmaceutical Assets
            </h3>
            <p className="admin-hide-mobile" style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
              Upload medicine packaging, logos, banners, or staff photos to the CDN gallery
            </p>
          </div>

          <div className="admin-upload-hdr-controls" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', width: '100%', minWidth: 0 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              <input
                type="checkbox"
                checked={autoUpload}
                onChange={(e) => setAutoUpload(e.target.checked)}
                style={{ accentColor: '#6828DC', cursor: 'pointer' }}
              />
              <span style={{ fontWeight: 600 }}>⚡ Auto-upload on file selection</span>
            </label>

            <div className="admin-upload-cat-wrap" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: '1 1 220px', width: '100%', maxWidth: '100%', minWidth: 0 }}>
              <label style={{ fontSize: '12.5px', fontWeight: 700, color: '#475569', flexShrink: 0 }}>
                Target Category:
              </label>
              <div style={{ flex: '1 1 180px', width: '100%', maxWidth: '100%', minWidth: 0 }}>
                <ThemeSelect
                  value={selectedTagForUpload}
                  onChange={(e) => setSelectedTagForUpload(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="PRODUCT">Pharmaceutical Products (Packaging, 3D Box, Strips)</option>
                  <option value="LOGO">Company Logo & Certifications</option>
                  <option value="PROFILE">Staff / User Profile Photos</option>
                  <option value="BANNER">Website Banners & CMS Assets</option>
                  <option value="OTHER">Other Promotional Inputs</option>
                </ThemeSelect>
              </div>
            </div>
          </div>
        </div>

        {uploadSuccess && (
          <div className="alert-banner alert-success">
            <CheckCircle2 size={18} style={{ color: '#10B981' }} />
            <span>{uploadSuccess}</span>
          </div>
        )}
        {uploadError && (
          <div className="alert-banner alert-error">
            <AlertCircle size={18} style={{ color: '#EF4444' }} />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/jpg,image/webp,image/svg+xml"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {/* Drag & Drop Upload Zone */}
        <div
          className="admin-gallery-dropzone"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          style={{
            border: isDragging ? '2.5px dashed #4F46E5' : '2px dashed #6828DC',
            borderRadius: '14px',
            padding: '36px 20px',
            textAlign: 'center',
            background: isDragging ? '#EEF2FF' : '#F5F3FF',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <div className="admin-gallery-dropzone-icon" style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: '#EDE9FE',
            color: '#6828DC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <UploadCloud size={26} />
          </div>
          <div className="admin-gallery-dropzone-title" style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>
            Click to upload or drag &amp; drop multiple images (1 to 50+ at once)
          </div>
          <div className="admin-gallery-dropzone-sub" style={{ fontSize: '13px', color: '#64748B', marginTop: '6px' }}>
            PNG, JPG, WEBP, SVG (Up to 30 MB per file) • Selected Category: <strong style={{ color: '#6828DC' }}>{selectedTagForUpload}</strong>
          </div>

          <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <span style={{
              background: '#FFFFFF',
              border: '1.5px solid #6828DC',
              color: '#6828DC',
              padding: '7px 16px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 4px rgba(104, 40, 220, 0.08)',
            }}>
              <UploadCloud size={15} />
              <span>Browse 30+ Images</span>
            </span>
          </div>
        </div>

        {/* Selected Files & Batch Upload Bar (outside dropzone, never blocked) */}
        {filesToUpload.length > 0 && !autoUpload && (
          <div style={{
            marginTop: '16px',
            padding: '16px 20px',
            background: '#FAF5FF',
            border: '1.5px solid #DDD6FE',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                {filesToUpload.length} image(s) selected ({(filesToUpload.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2)} MB)
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                Ready to upload to category: <strong>{selectedTagForUpload}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => { setFilesToUpload([]); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  color: '#64748B',
                  padding: '8px 14px',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>

              <Button
                variant="primary"
                size="sm"
                loading={uploadMutation.isPending}
                disabled={uploadMutation.isPending}
                onClick={handleUpload}
                style={{ padding: '8px 18px', fontSize: '13px', borderRadius: '6px' }}
              >
                <UploadCloud size={16} />
                <span>Upload {filesToUpload.length} Images Now</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* FILTER TABS & SEARCH BAR */}
      <div className="admin-card" style={{
        background: '#FFFFFF',
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        padding: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}>
        <div className="admin-gallery-filter-hdr" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          borderBottom: '1px solid #F1F5F9',
          paddingBottom: '16px',
          minWidth: 0,
        }}>
          {/* Tabs */}
          <div className="admin-gallery-filter-tabs" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setCurrentPage(1);
                    setSelectedIds([]);
                  }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 700,
                    border: '1px solid',
                    borderColor: isActive ? '#6828DC' : '#E2E8F0',
                    background: isActive ? '#6828DC' : '#F8FAFC',
                    color: isActive ? '#FFFFFF' : '#64748B',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Actions & Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', width: '100%', minWidth: 0 }}>
            {allItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (selectedIds.length === allItems.length && selectedIds.length > 0) {
                    handleDeselectAll();
                  } else {
                    handleSelectAllVisible();
                  }
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  background: selectedIds.length > 0 ? '#EDE9FE' : '#F8FAFC',
                  color: selectedIds.length > 0 ? '#6828DC' : '#475569',
                  border: '1.5px solid',
                  borderColor: selectedIds.length > 0 ? '#C4B5FD' : '#CBD5E1',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                title="Select or deselect all items in current view"
              >
                {selectedIds.length === allItems.length && selectedIds.length > 0 ? (
                  <>
                    <CheckSquare size={15} color="#6828DC" />
                    <span>Deselect All ({allItems.length})</span>
                  </>
                ) : (
                  <>
                    <Square size={15} color={selectedIds.length > 0 ? '#6828DC' : '#64748B'} />
                    <span>Select All ({allItems.length})</span>
                  </>
                )}
              </button>
            )}

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setIsBulkDeleteModalOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  background: '#FEE2E2',
                  color: '#DC2626',
                  border: '1.5px solid #FCA5A5',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Trash2 size={14} />
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
            )}

            {/* Search */}
            <div className="admin-search-wrap" style={{ width: '240px', flex: 'none' }}>
              <Search size={16} className="admin-search-icon" />
              <input
                type="text"
                placeholder="Search assets by name..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                  setSelectedIds([]);
                }}
                className="admin-search-input"
              />
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        {isLoading ? (
          <ZealLoader
            title="Loading Media & Certificate Assets"
            subtitle="Accessing secure Cloudinary asset storage..."
            size="lg"
            minHeight="340px"
          />
        ) : allItems.length === 0 ? (
          <div style={{
            padding: '60px 20px',
            textAlign: 'center',
            background: '#F8FAFC',
            borderRadius: '12px',
            border: '1.5px dashed #E2E8F0',
          }}>
            <Folder size={48} style={{ color: '#CBD5E1', margin: '0 auto 12px' }} />
            <div style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>No media files found</div>
            <p style={{ fontSize: '13px', color: '#64748B', marginTop: '4px' }}>
              Upload your first image above to start managing your digital pharma catalogue.
            </p>
          </div>
        ) : (
          <div className="admin-mobile-2col" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
            gap: '18px',
          }}>
            {allItems.map((item) => {
              const fullUrl = galleryService.formatUrl(item.url);
              const isCopied = copiedId === item._id;
              const isSelected = selectedIds.includes(item._id);
              return (
                <div
                  key={item._id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '12px',
                    border: isSelected ? '2px solid #6828DC' : '1px solid #E2E8F0',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 0 0 3px rgba(104, 40, 220, 0.15)' : '0 1px 3px rgba(0,0,0,0.05)',
                    position: 'relative',
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    className="admin-gallery-thumb"
                    onClick={() => setPreviewMedia(item)}
                    style={{
                      height: '160px',
                      background: isSelected ? '#FAF5FF' : '#F8FAFC',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden',
                      cursor: 'pointer',
                    }}
                    title="Click to preview image"
                  >
                    <img
                      src={fullUrl}
                      alt={item.originalName}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        padding: '8px',
                      }}
                      onError={(e) => {
                        (e.target as HTMLElement).style.opacity = '0.3';
                      }}
                    />

                    {/* Multi-Select Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSelect(item._id);
                      }}
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        background: isSelected ? '#6828DC' : 'rgba(255, 255, 255, 0.9)',
                        color: isSelected ? '#FFFFFF' : '#64748B',
                        border: isSelected ? 'none' : '1.5px solid #CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.12)',
                        transition: 'all 0.15s ease',
                        zIndex: 3,
                      }}
                      title={isSelected ? 'Deselect image' : 'Select image for bulk actions'}
                    >
                      {isSelected ? <Check size={15} strokeWidth={2.8} /> : <Square size={14} />}
                    </button>

                    {/* Tag Badge with Category Color */}
                    {(() => {
                      const meta = getCategoryMeta(item.tag || item.folder);
                      return (
                        <div
                          style={{
                            position: 'absolute',
                            top: '8px',
                            left: '8px',
                            background: meta.bg,
                            color: meta.color,
                            border: `1.5px solid ${meta.border}`,
                            borderRadius: '6px',
                            padding: '3px 8px',
                            fontSize: '11px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                            zIndex: 2,
                          }}
                        >
                          <span>{item.tag || item.folder || 'PRODUCT'}</span>
                        </div>
                      );
                    })()}

                    {/* Quick View Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewMedia(item);
                      }}
                      style={{
                        position: 'absolute',
                        bottom: '8px',
                        right: '8px',
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        background: 'rgba(15, 23, 42, 0.75)',
                        color: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: 'none',
                        cursor: 'pointer',
                        zIndex: 3,
                        transition: 'background 0.15s ease',
                      }}
                      title="View Fullscreen Preview"
                    >
                      <Eye size={14} />
                    </button>
                  </div>

                  {/* Card Info */}
                  <div className="admin-gallery-card-body" style={{ padding: '12px 14px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
                    <div style={{ minWidth: 0 }}>
                      <div
                        className="admin-gallery-card-title"
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={item.originalName}
                      >
                        {item.originalName}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                        {(item.size / 1024).toFixed(0)} KB • {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="admin-gallery-card-actions" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid #F1F5F9',
                    }}>
                      <button
                        type="button"
                        className="admin-gallery-copy-btn"
                        onClick={() => handleCopyLink(item)}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          background: isCopied ? '#ECFDF5' : '#F1F5F9',
                          color: isCopied ? '#065F46' : '#475569',
                          border: 'none',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                        title="Copy Public Asset Link"
                      >
                        {isCopied ? <Check size={13} style={{ color: '#10B981', flexShrink: 0 }} /> : <Copy size={13} style={{ flexShrink: 0 }} />}
                        <span>{isCopied ? 'Copied' : 'Copy Link'}</span>
                      </button>

                      <button
                        type="button"
                        className="admin-gallery-del-btn"
                        onClick={() => setDeletingId(item._id)}
                        style={{
                          width: '30px',
                          height: '30px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#FEF2F2',
                          color: '#EF4444',
                          border: 'none',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                        title="Delete Image"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Gallery Grid Pagination Controls */}
        {!isLoading && allItems.length > 0 && (
          <div style={{ marginTop: '24px', borderTop: '1px solid #E2E8F0', paddingTop: '8px' }}>
            <TablePagination
              currentPage={currentPage}
              totalPages={galleryData?.pagination?.totalPages || 1}
              totalItems={galleryData?.pagination?.total || 0}
              pageSize={pageSize}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 350, behavior: 'smooth' });
              }}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
              pageSizeOptions={[25, 50, 100, 200]}
            />
          </div>
        )}
      </div>

      {/* FULLSCREEN PREVIEW MODAL */}
      {previewMedia && (
        <Modal
          isOpen={!!previewMedia}
          onClose={() => setPreviewMedia(null)}
          title={previewMedia.originalName}
          size="lg"
          footer={
            <>
              <div
                className="admin-modal-ftr-span admin-gallery-preview-meta"
                style={{ fontSize: '13px', color: '#64748B', marginRight: 'auto' }}
              >
                Tag: <strong>{previewMedia.tag || 'PRODUCT'}</strong> • Size: {(previewMedia.size / 1024).toFixed(0)} KB
              </div>
              <div className="admin-modal-ftr-group" style={{ display: 'flex', gap: '8px' }}>
                <a
                  href={galleryService.formatUrl(previewMedia.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 600,
                    background: '#F1F5F9',
                    color: '#0F172A',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <ExternalLink size={14} />
                  <span>Open in New Tab</span>
                </a>
                <Button variant="primary" size="sm" onClick={() => setPreviewMedia(null)}>
                  Close
                </Button>
              </div>
            </>
          }
        >
          <div
            className="admin-gallery-preview-stage"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#FFFFFF',
              border: '1.5px solid #E2E8F0',
              borderRadius: '12px',
              padding: '16px',
              width: '100%',
              minHeight: '380px',
              maxHeight: '65vh',
              boxSizing: 'border-box',
              overflow: 'hidden',
            }}
          >
            <img
              src={galleryService.formatUrl(previewMedia.url)}
              alt={previewMedia.originalName}
              style={{
                width: '100%',
                height: '100%',
                maxHeight: '60vh',
                objectFit: 'contain',
                borderRadius: '8px',
                imageRendering: '-webkit-optimize-contrast',
              }}
            />
          </div>
        </Modal>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingId && (
        <Modal
          isOpen={!!deletingId}
          onClose={() => setDeletingId(null)}
          title="Delete Media File"
          size="sm"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setDeletingId(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleDeleteConfirm}>
                Yes, Delete File
              </Button>
            </>
          }
        >
          <div style={{ fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
            Are you sure you want to delete this media file from the gallery? Products or profiles using this image might lose their thumbnail.
          </div>
        </Modal>
      )}

      {/* STICKY FLOATING BULK ACTIONS BAR */}
      {selectedIds.length > 0 && (
        <div
          className="admin-gallery-bulk-bar"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#0F172A',
            color: '#FFFFFF',
            padding: '10px 20px',
            borderRadius: '999px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
            zIndex: 1000,
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <span style={{ fontSize: '13.5px', fontWeight: 700 }}>
            <span style={{ color: '#C4B5FD', fontWeight: 800 }}>{selectedIds.length}</span> asset{selectedIds.length > 1 ? 's' : ''} selected
          </span>
          <div style={{ width: '1px', height: '18px', background: '#334155' }} />
          <button
            type="button"
            onClick={handleDeselectAll}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setIsBulkDeleteModalOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 16px',
              borderRadius: '999px',
              background: '#EF4444',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)',
            }}
          >
            <Trash2 size={14} />
            <span>Delete Selected ({selectedIds.length})</span>
          </button>
        </div>
      )}

      {/* BULK DELETE CONFIRMATION MODAL */}
      {isBulkDeleteModalOpen && (
        <Modal
          isOpen={isBulkDeleteModalOpen}
          onClose={() => setIsBulkDeleteModalOpen(false)}
          title={`Delete ${selectedIds.length} Media Files`}
          size="sm"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={() => setIsBulkDeleteModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={isBatchDeleting}
                disabled={isBatchDeleting}
                onClick={handleBatchDeleteConfirm}
              >
                Yes, Delete {selectedIds.length} Files
              </Button>
            </>
          }
        >
          <div style={{ fontSize: '14px', color: '#475569', lineHeight: 1.5 }}>
            Are you sure you want to permanently delete <strong>{selectedIds.length}</strong> selected media file(s) from the gallery? Products or profiles using these images might lose their thumbnail.
          </div>
        </Modal>
      )}
    </div>
  );
};
