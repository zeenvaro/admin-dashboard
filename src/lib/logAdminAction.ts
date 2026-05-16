import { supabase } from '@/lib/supabase';

type LogSeverity = 'info' | 'warning' | 'critical';

export interface AdminLogPayload {
  action: string;
  module: string;
  description: string;
  severity?: LogSeverity;
  metadata?: Record<string, unknown>;
  // Optionally pass directly — if not provided, current session is used
  adminId?: string;
  adminEmail?: string;
  adminName?: string;
  role?: string;
}

/**
 * Logs an admin action to admin_activity_logs.
 * NEVER throws — if logging fails, it logs a dev-only console warning.
 */
export async function logAdminAction(payload: AdminLogPayload): Promise<void> {
  try {
    let adminId = payload.adminId;
    let adminEmail = payload.adminEmail;
    let adminName = payload.adminName;
    let role = payload.role;

    // If admin info not provided, pull from current session
    if (!adminId || !adminEmail) {
      const { data: { session } } = await supabase.auth.getSession();
      const authUser = session?.user;

      if (!authUser) return; // No session → skip logging silently

      adminId = adminId || authUser.id;
      adminEmail = adminEmail || authUser.email || 'unknown';

      if (!adminName || !role) {
        const { data: profile } = await supabase
          .from('admin_profiles')
          .select('full_name, role, id')
          .eq('auth_user_id', authUser.id)
          .single();

        adminName = adminName || profile?.full_name || 'Unknown Admin';
        role = role || profile?.role || 'viewer';
        // Use actual profile.id as the FK, not auth UUID
        if (profile?.id) adminId = profile.id;
      }
    }

    // Sanitize metadata — remove any sensitive-looking keys
    const sensitiveKeys = ['password', 'token', 'secret', 'key', 'api_key', 'authorization'];
    const sanitizedMetadata: Record<string, unknown> = {};
    if (payload.metadata) {
      for (const [k, v] of Object.entries(payload.metadata)) {
        if (!sensitiveKeys.some(sk => k.toLowerCase().includes(sk))) {
          sanitizedMetadata[k] = v;
        }
      }
    }

    await supabase.from('admin_activity_logs').insert([{
      admin_id: adminId,
      admin_email: adminEmail,
      admin_name: adminName,
      role,
      action: payload.action,
      module: payload.module,
      description: payload.description,
      severity: payload.severity || 'info',
      metadata: Object.keys(sanitizedMetadata).length > 0 ? sanitizedMetadata : null,
      created_at: new Date().toISOString(),
    }]);

  } catch (err) {
    // Never crash the calling action — dev-only warning
    if (process.env.NODE_ENV === 'development') {
      console.warn('[logAdminAction] Logging failed (non-critical):', err);
    }
  }
}
