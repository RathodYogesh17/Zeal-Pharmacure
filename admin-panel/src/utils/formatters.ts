const HEX_OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export const isMongoObjectId = (val: unknown): boolean =>
  typeof val === 'string' && HEX_OBJECT_ID_RE.test(val.trim());

/**
 * Resolves a populated user object, email, or raw ObjectId into a safe display label.
 */
export const formatUserDisplayName = (
  user: unknown,
  fallback = 'System Admin',
  usersMap?: Record<string, string>
): string => {
  if (!user) return fallback;
  if (typeof user === 'object' && user !== null) {
    const u = user as { _id?: string; name?: string; fullName?: string; email?: string };
    const candidate = u.name || u.fullName;
    if (candidate && typeof candidate === 'string' && !isMongoObjectId(candidate)) {
      return candidate.trim();
    }
    if (u.email && typeof u.email === 'string' && !isMongoObjectId(u.email)) {
      return u.email.split('@')[0] || u.email;
    }
    if (u._id && usersMap?.[u._id]) {
      return usersMap[u._id];
    }
    return fallback;
  }

  const str = String(user).trim();
  if (!str || str === 'Awaiting Action') return fallback;
  if (usersMap?.[str]) return usersMap[str];
  if (isMongoObjectId(str)) return fallback;
  return str;
};

export const formatRoleLabel = (role: unknown, fallback = 'Super Admin'): string => {
  if (!role) return fallback;
  if (typeof role === 'object' && role !== null) {
    const r = role as { name?: string; code?: string };
    const roleStr = r.name || r.code || fallback;
    return isMongoObjectId(roleStr) ? fallback : roleStr;
  }
  const str = String(role).trim();
  if (!str || isMongoObjectId(str)) return fallback;
  return str;
};
