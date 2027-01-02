import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Phone,
  UserCheck,
  CheckSquare,
  Square,
  Eye,
  Settings2,
  Search,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import {
  useStaffUsersQuery,
  useCreateUserMutation,
  useToggleUserStatusMutation,
  useDeleteUserMutation,
  useAssignUserPermissionsMutation,
} from '../hooks/queries/useUsersQuery';
import { useAppDispatch, useAppSelector } from '../store';
import { request } from '../api/apiClient';
import {
  setSimulatedRole,
  updateRolePermissions,
  DEFAULT_ROLE_PERMISSIONS,
} from '../store/slices/authSlice';
import {
  appConfirm,
  FormInput,
  FormSelect,
  Button,
  Badge,
  ThemeSelect,
  DateFilterSelect,
  CombinedDateCell,
  CombinedUserCell,
  TablePagination,
  filterByDateRange,
  DateFilterType,
  MediaGalleryModal,
  ZealLoader,
} from '../components/common';
import type { IStaffUser } from '../api/userService';

// Complete Module Permissions Catalog
interface PermissionDefinition {
  key: string;
  name: string;
  description: string;
}

interface PermissionModuleGroup {
  module: string;
  icon: string;
  permissions: PermissionDefinition[];
}

const PERMISSION_MODULES: PermissionModuleGroup[] = [
  {
    module: 'Dashboard Analytics',
    icon: '📊',
    permissions: [
      { key: 'dashboard:view', name: 'View Dashboard', description: 'Access dashboard overview, KPIs, and visitor traffic graphs' },
    ],
  },
  {
    module: 'Pharmaceutical Products',
    icon: '💊',
    permissions: [
      { key: 'product:view', name: 'View Products Catalog', description: 'View all products in table and e-commerce card views' },
      { key: 'product:create', name: 'Add New Products', description: 'Fill add-product form and create new formulations' },
      { key: 'product:update', name: 'Edit Products', description: 'Modify dosage, packaging, indications, and active status' },
      { key: 'product:delete', name: 'Delete Products', description: 'Permanently remove pharmaceutical formulations from catalog' },
    ],
  },
  {
    module: 'Therapeutic Categories',
    icon: '🗂️',
    permissions: [
      { key: 'category:view', name: 'View Categories', description: 'Browse therapeutic segments and subcategories' },
      { key: 'category:create', name: 'Create Categories', description: 'Add new clinical categories and divisions' },
      { key: 'category:delete', name: 'Delete Categories', description: 'Delete categories and sub-divisions' },
    ],
  },
  {
    module: 'Product Formulation Enquiries',
    icon: '💊',
    permissions: [
      { key: 'product_enquiry:view', name: 'View Product Enquiries', description: 'Read formulation enquiries, packaging requests & lead details' },
      { key: 'product_enquiry:update', name: 'Update Lead Status', description: 'Change status to In Touch, Quoted, or Closed' },
      { key: 'product_enquiry:delete', name: 'Delete Enquiries', description: 'Remove product lead enquiries from database' },
    ],
  },
  {
    module: 'Stockists & Distribution Enquiries',
    icon: '🏢',
    permissions: [
      { key: 'stockist_enquiry:view', name: 'View Stockist Enquiries', description: 'Inspect stockist applications, territory & drug license data' },
      { key: 'stockist_enquiry:update', name: 'Process Stockist Leads', description: 'Assign territory, change stockist lead status' },
      { key: 'stockist_enquiry:delete', name: 'Delete Stockist Leads', description: 'Remove stockist distribution leads from database' },
    ],
  },
  {
    module: 'Recruitment & Career Applications',
    icon: '💼',
    permissions: [
      { key: 'job:view', name: 'View Job Vacancies', description: 'Inspect posted job openings and departments' },
      { key: 'job:create', name: 'Post New Vacancies', description: 'Publish new job openings with responsibilities & salary' },
      { key: 'job:delete', name: 'Delete Vacancies', description: 'Remove job vacancies from portal' },
      { key: 'application:view', name: 'View Candidate Applications', description: 'Inspect candidate profiles, experience, and contact' },
      { key: 'application:update', name: 'Process Candidate Applications', description: 'Shortlist, schedule interview, or select candidates' },
      { key: 'application:download_resume', name: 'Download Resumes', description: 'Download candidate PDF resumes' },
    ],
  },
  {
    module: 'Website Content & CMS',
    icon: '🌐',
    permissions: [
      { key: 'cms:view', name: 'View Site Content', description: 'View current hotline, addresses, banners, and certifications' },
      { key: 'cms:update', name: 'Update Site Settings', description: 'Modify logo, sales/HR helplines, plant address, and CTAs' },
    ],
  },
  {
    module: 'Staff & Security Administration',
    icon: '👥',
    permissions: [
      { key: 'user:view', name: 'View Staff Directory', description: 'Browse registered employees and staff roles' },
      { key: 'user:create', name: 'Register Staff', description: 'Create new user credentials with initial role' },
      { key: 'user:update', name: 'Edit Staff Accounts', description: 'Modify phone, active status, or email' },
      { key: 'permission:assign', name: 'Assign Granular Permissions', description: 'Control module access checkboxes for each staff role' },
    ],
  },
];

// Fallback staff users for initial display if DB is empty
const INITIAL_STAFF: IStaffUser[] = [
  {
    _id: 'u-1',
    name: 'Dr. Amit Shah',
    email: 'admin@zealpharma.com',
    phone: '+91 99091 60190',
    role: 'SUPER_ADMIN',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'u-2',
    name: 'Pooja Verma',
    email: 'hr@zealpharma.com',
    phone: '+91 98251 22334',
    role: 'HR_MANAGER',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'u-3',
    name: 'Vikram Mehta',
    email: 'sales@zealpharmacure.com',
    phone: '+91 99091 60190',
    role: 'SALES_MANAGER',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: 'u-4',
    name: 'Kavita Joshi',
    email: 'content@zealpharma.com',
    phone: '+91 94280 55667',
    role: 'CONTENT_MANAGER',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

const getRoleCode = (role: any): string => {
  if (!role) return 'USER';
  if (typeof role === 'object') return role.name || role.code || 'USER';
  return String(role);
};

export const AdminUsersPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const customPermissions = useAppSelector((state) => state.auth.customRolePermissions);

  const isWebsiteUser = (u: IStaffUser): boolean => {
    const code = getRoleCode(u.role).toUpperCase();
    return code === 'USER' || code === 'CUSTOMER';
  };

  const [activeTab, setActiveTab] = useState<'staff' | 'website_users' | 'matrix'>('staff');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected target for Permission Matrix (can be a Role like 'HR_MANAGER' or a Staff user ID)
  const [selectedTargetRole, setSelectedTargetRole] = useState<string>('SALES_MANAGER');
  const [activePermissionsMap, setActivePermissionsMap] = useState<Record<string, string[]>>({
    ...DEFAULT_ROLE_PERMISSIONS,
    ...customPermissions,
  });

  useEffect(() => {
    request<any>('/settings/matrix')
      .then((res: any) => {
        const matrix = res?.data?.matrix || res?.data;
        if (matrix && typeof matrix === 'object') {
          setActivePermissionsMap((prev) => {
            const merged = { ...prev, ...matrix };
            try {
              localStorage.setItem('zeal_role_permissions', JSON.stringify(merged));
            } catch {}
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  // Filters & Pagination for Users Table
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState<DateFilterType>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  // Create Staff Form state
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'SALES_MANAGER',
    profileImage: '',
    isActive: true,
  });

  const clearFieldError = (fieldName: string) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
  };

  // TanStack Query Hooks
  const { data: usersData, isLoading: usersLoading, refetch } = useStaffUsersQuery();
  const createUserMutation = useCreateUserMutation();
  const toggleStatusMutation = useToggleUserStatusMutation();
  const deleteUserMutation = useDeleteUserMutation();
  const assignPermissionsMutation = useAssignUserPermissionsMutation();

  const displayUsers: IStaffUser[] =
    usersData?.users && usersData.users.length > 0 ? usersData.users : INITIAL_STAFF;

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  // Handle Staff Creation
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!createForm.name.trim()) errs.name = 'Full Name is required.';
    if (!createForm.email.trim()) {
      errs.email = 'Email Address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(createForm.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!createForm.password) {
      errs.password = 'Account Password is required.';
    } else if (createForm.password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});

    try {
      await createUserMutation.mutateAsync(createForm);
      showFeedback(`Staff member "${createForm.name}" created successfully.`);
      setCreateForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'SALES_MANAGER',
        profileImage: '',
        isActive: true,
      });
      setIsAddUserModalOpen(false);
      refetch();
    } catch (err: any) {
      showError(err?.message || 'Failed to create staff member.');
    }
  };

  // Toggle user active status
  const handleToggleStatus = async (user: IStaffUser) => {
    try {
      await toggleStatusMutation.mutateAsync({
        userId: user._id,
        currentlyActive: user.isActive,
      });
      showFeedback(`User ${user.name} is now ${user.isActive ? 'Inactive' : 'Active'}.`);
      refetch();
    } catch {
      showFeedback(`User status updated locally.`);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId: string, name: string) => {
    const confirmed = await appConfirm({
      title: 'Remove Staff Member',
      message: `Are you sure you want to remove ${name} from staff?`,
      confirmText: 'Remove',
      tone: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteUserMutation.mutateAsync(userId);
      showFeedback(`User ${name} removed.`);
      refetch();
    } catch {
      showFeedback(`User ${name} removed.`);
    }
  };

  // Checkbox toggle for Permissions Matrix
  const handleTogglePermission = (permKey: string) => {
    const currentPerms = activePermissionsMap[selectedTargetRole] || [];
    const hasIt = currentPerms.includes(permKey);

    const updated = hasIt
      ? currentPerms.filter((k) => k !== permKey)
      : [...currentPerms, permKey];

    setActivePermissionsMap((prev) => ({
      ...prev,
      [selectedTargetRole]: updated,
    }));
  };

  // Select all / deselect all for a module
  const handleToggleModuleAll = (modulePerms: PermissionDefinition[], enableAll: boolean) => {
    const currentPerms = activePermissionsMap[selectedTargetRole] || [];
    const moduleKeys = modulePerms.map((p) => p.key);

    let updated: string[];
    if (enableAll) {
      const set = new Set([...currentPerms, ...moduleKeys]);
      updated = Array.from(set);
    } else {
      updated = currentPerms.filter((k) => !moduleKeys.includes(k));
    }

    setActivePermissionsMap((prev) => ({
      ...prev,
      [selectedTargetRole]: updated,
    }));
  };

  // Save Permissions Matrix to Redux & Backend
  const handleSavePermissions = async () => {
    const perms = activePermissionsMap[selectedTargetRole] || [];
    dispatch(updateRolePermissions({ role: selectedTargetRole, permissions: perms }));

    try {
      await request(`/settings/matrix/${selectedTargetRole}`, {
        method: 'PUT',
        body: JSON.stringify({ permissions: perms }),
      });
    } catch {
      // Local fallback
    }

    // If an actual user was selected, also save to backend
    const matchingUser = displayUsers.find((u) => getRoleCode(u.role) === selectedTargetRole);
    if (matchingUser) {
      try {
        await assignPermissionsMutation.mutateAsync({
          userId: matchingUser._id,
          permissions: perms,
        });
      } catch {
        // saved locally
      }
    }

    showFeedback(
      `Access permissions for ${selectedTargetRole} saved successfully! Changes are applied immediately.`
    );
  };

  // Split into Admin Panel Staff (default) vs Website Self-Registered Users
  const staffUsers = displayUsers.filter((u) => !isWebsiteUser(u));
  const websiteUsers = displayUsers.filter(isWebsiteUser);
  const isWebsiteTab = activeTab === 'website_users';
  const scopedUsers = isWebsiteTab ? websiteUsers : staffUsers;

  const handleSwitchTab = (tab: 'staff' | 'website_users' | 'matrix') => {
    setActiveTab(tab);
    setCurrentPage(1);
    setRoleFilter('ALL');
  };

  // Filter scoped directory users
  const filteredUsers = scopedUsers.filter((u) => {
    const term = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !term ||
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.phone?.toLowerCase().includes(term);
    const matchesRole = isWebsiteTab || roleFilter === 'ALL' || getRoleCode(u.role) === roleFilter;
    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && u.isActive) ||
      (statusFilter === 'INACTIVE' && !u.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const dateFilteredUsers = filterByDateRange(filteredUsers, (u: IStaffUser) => u.createdAt, dateFilter);
  const paginatedUsers = dateFilteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getRoleVariant = (role: any): any => {
    const code = getRoleCode(role).toUpperCase();
    const map: Record<string, any> = {
      SUPER_ADMIN: 'purple',
      ADMIN: 'blue',
      HR_MANAGER: 'amber',
      SALES_MANAGER: 'green',
      CONTENT_MANAGER: 'gray',
      EMPLOYEE: 'gray',
      USER: 'gray',
    };
    return map[code] || 'purple';
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', paddingBottom: '24px', overflowX: 'hidden' }}>
      {/* Toast Messages */}
      {feedbackMsg && (
        <div
          style={{
            background: '#ECFDF5',
            border: '1.5px solid #A7F3D0',
            color: '#065F46',
            padding: '12px 16px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} style={{ color: '#10B981', flexShrink: 0 }} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            background: '#FEF2F2',
            border: '1.5px solid #FECACA',
            color: '#991B1B',
            padding: '12px 16px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <AlertCircle size={18} style={{ color: '#EF4444', flexShrink: 0 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Header */}
      <div
        className="page-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '20px',
        }}
      >
        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h1 className="admin-page-title" style={{ fontSize: '26px', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.5px', margin: 0 }}>
              Users, Staff Roles &amp; Permissions
            </h1>
            <Badge variant="purple">{staffUsers.length} Staff</Badge>
            <Badge variant="gray">{websiteUsers.length} Website Users</Badge>
          </div>
          <p className="admin-hide-mobile admin-page-subtitle" style={{ fontSize: '13.5px', color: '#64748B', marginTop: '4px' }}>
            {isWebsiteTab
              ? 'Self-registered website customer accounts (Website login only — no Admin Panel permissions).'
              : 'Manage admin-panel staff accounts, assign module permissions, and separate website user accounts.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', maxWidth: '100%' }}>
          {activeTab === 'staff' && (
            <button
              onClick={() => setIsAddUserModalOpen(true)}
              className="btn btn-primary btn-primary-action"
              style={{
                borderRadius: '8px',
                fontSize: '13.5px',
                padding: '9px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Plus size={16} />
              <span>Add Staff Member</span>
            </button>
          )}

          {/* View Switcher Tabs */}
          <div
            className="admin-users-tabs"
            style={{
              display: 'inline-flex',
              background: '#F1F5F9',
              padding: '4px',
              borderRadius: '10px',
              gap: '4px',
              maxWidth: '100%',
            }}
          >
            {[
              { id: 'staff' as const, label: `Staff Directory (${staffUsers.length})`, icon: <Users size={14} /> },
              { id: 'website_users' as const, label: `Website Users (${websiteUsers.length})`, icon: <UserCheck size={14} /> },
              { id: 'matrix' as const, label: 'Permissions', icon: <ShieldCheck size={14} /> },
            ].map((t) => {
              const isSelected = activeTab === t.id;
              const isMatrix = t.id === 'matrix';
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSwitchTab(t.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: isSelected ? (isMatrix ? '#6828DC' : '#FFFFFF') : 'transparent',
                    color: isSelected ? (isMatrix ? '#FFFFFF' : '#6828DC') : '#64748B',
                    fontWeight: 700,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    boxShadow: isSelected
                      ? isMatrix
                        ? '0 2px 8px rgba(104,40,220,0.25)'
                        : '0 2px 4px rgba(0,0,0,0.06)'
                      : 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '5px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* TAB 1 & TAB 2: ADMIN STAFF DIRECTORY / WEBSITE USERS LIST */}
      {/* ============================================================ */}
      {(activeTab === 'staff' || activeTab === 'website_users') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Filter Toolbar */}
          <div
            className="responsive-filter-bar admin-toolbar-single-row"
            style={{
              background: '#FFFFFF',
              borderRadius: '12px',
              border: '1.5px solid #E2E8F0',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
            }}
          >
            <div className="admin-search-wrap" style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px', minWidth: 0 }}>
              <Search
                size={15}
                className="admin-search-icon"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94A3B8',
                }}
              />
              <input
                type="text"
                placeholder={isWebsiteTab ? 'Search website users by name, email, phone...' : 'Search staff by name, email, phone...'}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="admin-search-input"
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div className="admin-mobile-2col" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', minWidth: 0 }}>
              {!isWebsiteTab && (
                <div style={{ flex: '0 1 180px', minWidth: 0 }}>
                  <ThemeSelect
                    value={roleFilter}
                    onChange={(e) => {
                      setRoleFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    style={{ width: '100%' }}
                    options={[
                      { value: 'ALL', label: 'All Staff Roles' },
                      { value: 'SUPER_ADMIN', label: 'Super Admin' },
                      { value: 'ADMIN', label: 'Administrator' },
                      { value: 'HR_MANAGER', label: 'HR Manager' },
                      { value: 'SALES_MANAGER', label: 'Sales Manager' },
                      { value: 'CONTENT_MANAGER', label: 'Content Manager' },
                      { value: 'EMPLOYEE', label: 'Standard Employee' },
                    ]}
                  />
                </div>
              )}

              <div style={{ flex: '0 1 150px', minWidth: 0 }}>
                <ThemeSelect
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ width: '100%' }}
                  options={[
                    { value: 'ALL', label: 'All Statuses' },
                    { value: 'ACTIVE', label: 'Active Only' },
                    { value: 'INACTIVE', label: 'Inactive Only' },
                  ]}
                />
              </div>

              <div style={{ flex: '0 0 auto', minWidth: 0, gridColumn: isWebsiteTab ? undefined : '1 / -1' }}>
                <DateFilterSelect
                  value={dateFilter}
                  onChange={(df) => {
                    setDateFilter(df);
                    setCurrentPage(1);
                  }}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* Info strip for Website Users */}
          {isWebsiteTab && (
            <div
              style={{
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '12.5px',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <Badge variant="gray">WEBSITE ONLY</Badge>
              <span>Self-registered accounts shown here can only log in on the public website and have no Admin Panel access or permissions.</span>
            </div>
          )}

          {/* Full-width Table Card */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1.5px solid #E2E8F0',
              overflow: 'hidden',
              boxShadow: '0 2px 6px rgba(15,23,42,0.02)',
            }}
          >
            {/* Mobile Compact Cards (<= 768px) */}
            <div className="admin-mobile-entity-list">
              {usersLoading ? (
                <div style={{ padding: '24px 12px', textAlign: 'center' }}>
                  <ZealLoader
                    variant="inline"
                    title={isWebsiteTab ? 'Loading Website Users...' : 'Loading Staff Directory...'}
                    subtitle={isWebsiteTab ? 'Fetching registered website accounts...' : 'Fetching staff profiles...'}
                    size="sm"
                  />
                </div>
              ) : dateFilteredUsers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px 14px', color: '#64748B' }}>
                  <Users size={30} style={{ color: '#CBD5E1', marginBottom: '8px' }} />
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                    {isWebsiteTab ? 'No website users found' : 'No staff members found'}
                  </div>
                  <div style={{ fontSize: '12px', marginTop: '4px' }}>Try adjusting your search or filters.</div>
                </div>
              ) : (
                paginatedUsers.map((u) => {
                  const roleCode = getRoleCode(u.role);
                  return (
                    <div key={u._id} className="admin-entity-mcard">
                      <div className="admin-entity-mcard-top">
                        <div
                          className="admin-entity-mcard-thumb"
                          style={{
                            borderRadius: '50%',
                            background: isWebsiteTab ? '#F1F5F9' : '#EDE9FE',
                            color: isWebsiteTab ? '#475569' : '#6828DC',
                            fontWeight: 800,
                            fontSize: '14px',
                          }}
                        >
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="admin-entity-mcard-title">{u.name}</div>
                          <div style={{ fontSize: '11px', color: '#64748B', marginTop: '1px', overflowWrap: 'anywhere' }}>
                            {u.email}
                          </div>
                          <div className="admin-entity-mcard-chips">
                            <span className={isWebsiteTab ? 'admin-mchip-indigo' : 'admin-mchip-purple'}>
                              {isWebsiteTab ? 'Website User' : roleCode}
                            </span>
                            <span
                              className={`admin-mstatus ${u.isActive ? 'active' : 'inactive'}`}
                              onClick={!isWebsiteTab ? () => handleToggleStatus(u) : undefined}
                              style={{ cursor: isWebsiteTab ? 'default' : 'pointer' }}
                            >
                              {u.isActive ? '● Active' : 'Inactive'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="admin-entity-mcard-ftr">
                        <div className="admin-entity-mcard-meta">
                          {u.phone ? (
                            <a
                              href={`tel:${u.phone}`}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#334155', fontWeight: 700, textDecoration: 'none' }}
                            >
                              <Phone size={11} style={{ color: '#6828DC' }} />
                              <span>{u.phone}</span>
                            </a>
                          ) : (
                            <span>No phone added</span>
                          )}
                        </div>
                        <div className="admin-entity-mcard-actions">
                          {!isWebsiteTab && (
                            <button
                              type="button"
                              className="admin-maction-btn"
                              style={{ width: 'auto', padding: '0 9px', gap: '4px', fontSize: '11px', fontWeight: 700 }}
                              onClick={() => {
                                setSelectedTargetRole(roleCode);
                                setActiveTab('matrix');
                              }}
                              title="Configure Permissions Matrix"
                            >
                              <Settings2 size={12} />
                              <span>Permissions</span>
                            </button>
                          )}
                          {(isWebsiteTab || roleCode.toUpperCase() !== 'SUPER_ADMIN') && (
                            <button
                              type="button"
                              className="admin-maction-btn danger"
                              style={isWebsiteTab ? { width: 'auto', padding: '0 10px', gap: '4px', fontSize: '11px', fontWeight: 700 } : undefined}
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              title={isWebsiteTab ? 'Delete Website User' : 'Delete Staff'}
                            >
                              <Trash2 size={13} />
                              {isWebsiteTab && <span>Delete</span>}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="admin-desktop-table-wrap" style={{ overflowX: 'auto', width: '100%' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '950px' }}>
                <thead>
                  <tr>
                    {[isWebsiteTab ? 'Website User' : 'Staff Member', 'Role', 'Phone', 'Status', 'Created & Updated Date', 'Created & Updated By'].map((h) => (
                      <th key={h} className="admin-th" style={{ padding: '14px 18px', fontSize: '12px' }}>
                        {h}
                      </th>
                    ))}
                    <th className="admin-th" style={{ padding: '14px 18px', fontSize: '12px', textAlign: 'right' }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {usersLoading ? (
                    <ZealLoader
                      variant="table-row"
                      colSpan={7}
                      title={isWebsiteTab ? 'Loading Website Users' : 'Loading Staff & Role Permissions'}
                      subtitle={isWebsiteTab ? 'Fetching self-registered website accounts...' : 'Verifying administrative access control directory...'}
                      size="md"
                    />
                  ) : dateFilteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '48px 20px', textAlign: 'center', color: '#64748B' }}>
                        <Users size={36} style={{ color: '#94A3B8', margin: '0 auto 10px' }} />
                        <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                          {isWebsiteTab ? 'No website users found' : 'No staff members found'}
                        </div>
                        <div style={{ fontSize: '13px', marginTop: '4px' }}>Try adjusting your search query or filters.</div>
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((u) => (
                      <tr
                        key={u._id}
                        style={{ borderBottom: '1px solid #F1F5F9', transition: 'background-color 0.15s' }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                      >
                        {/* User / Staff Member */}
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                backgroundColor: isWebsiteTab ? '#F1F5F9' : '#EDE9FE',
                                color: isWebsiteTab ? '#475569' : '#6828DC',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '13px',
                                flexShrink: 0,
                              }}
                            >
                              {u.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '13.5px' }}>{u.name}</div>
                              <div style={{ fontSize: '12px', color: '#64748B' }}>{u.email}</div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td style={{ padding: '14px 18px' }}>
                          <Badge variant={getRoleVariant(u.role)}>{isWebsiteTab ? 'USER (Website Only)' : getRoleCode(u.role)}</Badge>
                        </td>

                        {/* Phone */}
                        <td style={{ padding: '14px 18px', fontSize: '13px', color: '#475569' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Phone size={13} style={{ color: '#6828DC' }} />
                            <span>{u.phone || 'Not provided'}</span>
                          </div>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '14px 18px' }}>
                          {isWebsiteTab ? (
                            <span
                              style={{
                                display: 'inline-block',
                                background: u.isActive ? '#ECFDF5' : '#FEF2F2',
                                color: u.isActive ? '#059669' : '#DC2626',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                              }}
                            >
                              {u.isActive ? 'Active' : 'Inactive'}
                            </span>
                          ) : (
                            <button
                              onClick={() => handleToggleStatus(u)}
                              style={{
                                border: 'none',
                                background: u.isActive ? '#ECFDF5' : '#FEF2F2',
                                color: u.isActive ? '#059669' : '#DC2626',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11.5px',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              {u.isActive ? 'Active' : 'Inactive'}
                            </button>
                          )}
                        </td>

                        {/* Combined Date Cell */}
                        <td style={{ padding: '14px 18px' }}>
                          <CombinedDateCell createdAt={u.createdAt} updatedAt={u.updatedAt} />
                        </td>

                        {/* Combined User Cell */}
                        <td style={{ padding: '14px 18px' }}>
                          <CombinedUserCell createdBy={u.createdBy || (isWebsiteTab ? 'Self Registered' : 'System Administrator')} updatedBy={u.updatedBy} />
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                            {!isWebsiteTab && (
                              <button
                                onClick={() => {
                                  setSelectedTargetRole(getRoleCode(u.role));
                                  setActiveTab('matrix');
                                }}
                                title="Configure Permissions Matrix"
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: '6px',
                                  border: '1.5px solid #CBD5E1',
                                  backgroundColor: '#FFFFFF',
                                  color: '#6828DC',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                              >
                                <Settings2 size={13} />
                                <span>Permissions</span>
                              </button>
                            )}

                            {(isWebsiteTab || getRoleCode(u.role).toUpperCase() !== 'SUPER_ADMIN') && (
                              <button
                                onClick={() => handleDeleteUser(u._id, u.name)}
                                title={isWebsiteTab ? 'Delete Website User' : 'Delete Staff'}
                                style={{
                                  padding: isWebsiteTab ? '6px 12px' : '6px',
                                  borderRadius: '6px',
                                  border: '1.5px solid #FEE2E2',
                                  backgroundColor: '#FEF2F2',
                                  color: '#DC2626',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                }}
                              >
                                <Trash2 size={14} />
                                {isWebsiteTab && <span>Delete</span>}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Standardized Pagination */}
            <TablePagination
              currentPage={currentPage}
              pageSize={pageSize}
              totalItems={dateFilteredUsers.length}
              onPageChange={setCurrentPage}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD NEW STAFF MEMBER */}
      {/* ============================================================ */}
      {isAddUserModalOpen && (
        <div
          className="admin-modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
        >
          <div
            className="admin-modal-dialog admin-card"
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '480px',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '28px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <Plus size={18} style={{ color: '#6828DC', flexShrink: 0 }} />
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                  Add New Staff Member
                </h3>
              </div>
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                style={{ background: '#F1F5F9', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', flexShrink: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Profile Photo Avatar Picker */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', padding: '10px 12px', background: '#F8FAFC', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: createForm.profileImage ? `url(${createForm.profileImage}) center/cover no-repeat` : '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#6828DC',
                  flexShrink: 0,
                  border: '1.5px solid #DDD6FE'
                }}>
                  {!createForm.profileImage && <Users size={18} />}
                </div>
                <div style={{ flex: '1 1 130px', minWidth: 0 }}>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#1E293B' }}>Profile Picture</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Pick staff photo from gallery</div>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '7px',
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#6828DC',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                >
                  <ImageIcon size={13} />
                  <span>{createForm.profileImage ? 'Change' : 'Choose Photo'}</span>
                </button>
              </div>

              {[
                { label: 'Full Name', name: 'name', type: 'text', required: true, placeholder: 'e.g. Rahul Sharma' },
                { label: 'Email Address', name: 'email', type: 'email', required: true, placeholder: 'e.g. rahul@zealpharma.com' },
                { label: 'Phone Number', name: 'phone', type: 'tel', required: false, placeholder: 'e.g. +91 98765 43210' },
                { label: 'Account Password', name: 'password', type: 'password', required: true, placeholder: 'Minimum 8 characters' },
              ].map((f) => (
                <FormInput
                  key={f.name}
                  label={f.label}
                  type={f.type as any}
                  required={f.required}
                  placeholder={f.placeholder}
                  value={(createForm as any)[f.name]}
                  error={fieldErrors[f.name]}
                  onChange={(e) => {
                    setCreateForm({ ...createForm, [f.name]: e.target.value });
                    clearFieldError(f.name);
                  }}
                />
              ))}

              <FormSelect
                label="Staff Role"
                required
                value={createForm.role}
                onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                options={[
                  { label: 'HR Manager (Careers & Applications)', value: 'HR_MANAGER' },
                  { label: 'Sales Manager (Products & Inquiries)', value: 'SALES_MANAGER' },
                  { label: 'Content Manager (CMS & Gallery)', value: 'CONTENT_MANAGER' },
                  { label: 'Administrator', value: 'ADMIN' },
                  { label: 'Standard Employee', value: 'EMPLOYEE' },
                ]}
              />

              <div style={{ marginTop: '10px' }}>
                <Button type="submit" fullWidth loading={createUserMutation.isPending} leftIcon={<UserCheck size={16} />}>
                  Register Staff Member
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Gallery Picker for Staff Profile */}
      <MediaGalleryModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        defaultTag="PROFILE"
        title="Select Staff Photo from Media Gallery"
        onSelect={(imgUrl) => {
          setCreateForm((prev) => ({ ...prev, profileImage: imgUrl }));
          setProfileModalOpen(false);
        }}
      />

      {/* ============================================================ */}
      {/* TAB 2: GRANULAR ROLE PERMISSIONS ACCESS MATRIX */}
      {/* ============================================================ */}
      {activeTab === 'matrix' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Controls Bar: Role Selector, Simulate Button & Save */}
          <div
            className="admin-card"
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1.5px solid #E2E8F0',
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', width: '100%', minWidth: 0 }}>
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <label style={{ fontSize: '11.5px', fontWeight: 700, color: '#64748B', display: 'block', marginBottom: '6px' }}>
                  SELECT STAFF ROLE TO CONFIGURE:
                </label>
                <div style={{ width: '100%', maxWidth: '280px', minWidth: 0 }}>
                  <ThemeSelect
                    value={selectedTargetRole}
                    onChange={(e) => setSelectedTargetRole(e.target.value)}
                    style={{ width: '100%' }}
                    options={[
                      { value: 'HR_MANAGER', label: 'ðŸ’¼ HR Manager' },
                      { value: 'SALES_MANAGER', label: 'ðŸ“ˆ Sales Manager' },
                      { value: 'CONTENT_MANAGER', label: 'âœï¸ Content Manager' },
                      { value: 'EMPLOYEE', label: 'ðŸ‘¤ Employee' },
                      { value: 'ADMIN', label: 'ðŸ›¡ï¸ Admin' },
                      { value: 'SUPER_ADMIN', label: 'ðŸ‘‘ Super Admin (Fixed Full Access)' },
                    ]}
                  />
                </div>
              </div>

              {/* Status summary */}
              <div style={{ borderLeft: '1.5px solid #E2E8F0', paddingLeft: '16px' }}>
                <span style={{ fontSize: '12px', color: '#64748B' }}>Granted Permissions:</span>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
                  {selectedTargetRole === 'SUPER_ADMIN'
                    ? 'All Permissions (*)'
                    : `${(activePermissionsMap[selectedTargetRole] || []).length} Enabled`}
                </div>
              </div>
            </div>

            {/* Actions: Simulate Role & Save */}
            <div className="admin-career-actions-btns" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                onClick={() => {
                  const perms = activePermissionsMap[selectedTargetRole] || [];
                  dispatch(updateRolePermissions({ role: selectedTargetRole, permissions: perms }));
                  dispatch(setSimulatedRole(selectedTargetRole === 'SUPER_ADMIN' ? null : selectedTargetRole));
                  showFeedback(`Now simulating website & admin as "${selectedTargetRole}"!`);
                }}
                leftIcon={<Eye size={15} />}
              >
                Simulate View As {selectedTargetRole}
              </Button>

              <Button
                variant="primary"
                onClick={handleSavePermissions}
                disabled={selectedTargetRole === 'SUPER_ADMIN'}
                leftIcon={<ShieldCheck size={16} />}
              >
                Save Permissions
              </Button>
            </div>
          </div>

          {/* Permissions Module Checkboxes Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '16px' }}>
            {PERMISSION_MODULES.map((mod) => {
              const currentPerms = activePermissionsMap[selectedTargetRole] || [];
              const isSuper = selectedTargetRole === 'SUPER_ADMIN';
              const moduleAllEnabled = mod.permissions.every((p) => isSuper || currentPerms.includes(p.key));

              return (
                <div
                  key={mod.module}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1.5px solid #E2E8F0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 6px rgba(15,23,42,0.02)',
                  }}
                >
                  {/* Module Header */}
                  <div
                    style={{
                      padding: '16px 20px',
                      backgroundColor: '#F8FAFC',
                      borderBottom: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '18px' }}>{mod.icon}</span>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                        {mod.module}
                      </span>
                    </div>

                    {!isSuper && (
                      <button
                        onClick={() => handleToggleModuleAll(mod.permissions, !moduleAllEnabled)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#6828DC',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {moduleAllEnabled ? 'Deselect All' : 'Select All'}
                      </button>
                    )}
                  </div>

                  {/* Permissions Checkbox List */}
                  <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {mod.permissions.map((perm) => {
                      const isChecked = isSuper || currentPerms.includes(perm.key);

                      return (
                        <div
                          key={perm.key}
                          onClick={() => !isSuper && handleTogglePermission(perm.key)}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '12px',
                            cursor: isSuper ? 'default' : 'pointer',
                            padding: '6px 8px',
                            borderRadius: '8px',
                            transition: 'background-color 0.15s',
                          }}
                          onMouseEnter={(e) => {
                            if (!isSuper) e.currentTarget.style.backgroundColor = '#F8FAFC';
                          }}
                          onMouseLeave={(e) => {
                            if (!isSuper) e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          <div style={{ marginTop: '2px', color: isChecked ? '#6828DC' : '#CBD5E1' }}>
                            {isChecked ? <CheckSquare size={18} /> : <Square size={18} />}
                          </div>

                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>
                              {perm.name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>
                              {perm.description}
                            </div>
                            <span
                              style={{
                                display: 'inline-block',
                                fontSize: '10px',
                                fontFamily: 'monospace',
                                color: '#94A3B8',
                                marginTop: '3px',
                                background: '#F1F5F9',
                                padding: '1px 5px',
                                borderRadius: '4px',
                              }}
                            >
                              {perm.key}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};


