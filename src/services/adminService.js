import { assertSupabase } from './supabase';

export async function fetchProfilesByRole(role) {
  const client = assertSupabase();
  let query = client
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (role) query = query.eq('role', role);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function updateResidentVerification(profileId, verificationStatus) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('profiles')
    .update({
      verification_status: verificationStatus,
      is_active: verificationStatus !== 'suspended',
    })
    .eq('id', profileId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateStaffAccount(profileId, updates) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('profiles')
    .update(updates)
    .eq('id', profileId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Invokes the secure Edge Function (uses service role ONLY on server side after verifying caller is Admin).
export async function createStaffAccountSecurely({ full_name, email, phone, password, role = 'staff' }) {
  const client = assertSupabase();
  const { data, error } = await client.functions.invoke('create-staff-user', {
    body: { full_name, email, phone, password, role },
  });
  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function assignGrievanceToStaff({
  grievanceId,
  staffId,
  assignedBy,
  remarks,
  targetDate,
  oldStatus,
}) {
  const client = assertSupabase();

  const { error: assignErr } = await client.from('grievance_assignments').insert({
    grievance_id: grievanceId,
    staff_id: staffId,
    assigned_by: assignedBy,
    remarks: remarks?.trim() || null,
    target_date: targetDate ? new Date(targetDate).toISOString() : null,
  });
  if (assignErr) throw assignErr;

  const updateFields = {
    assigned_staff_id: staffId,
    status: 'Assigned',
  };
  if (targetDate) {
    updateFields.target_resolution_date = new Date(targetDate).toISOString();
  }

  const { data: updated, error: updateErr } = await client
    .from('grievances')
    .update(updateFields)
    .eq('id', grievanceId)
    .select()
    .single();
  if (updateErr) throw updateErr;

  const { error: logErr } = await client.from('grievance_updates').insert({
    grievance_id: grievanceId,
    updated_by: assignedBy,
    old_status: oldStatus,
    new_status: 'Assigned',
    remarks: remarks?.trim() || 'Assigned to association maintenance staff.',
    is_public: true,
  });
  if (logErr) throw logErr;

  return updated;
}

export async function saveCategory(category) {
  const client = assertSupabase();
  const slug =
    category.slug ||
    category.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const payload = {
    name: category.name.trim(),
    slug,
    description: category.description?.trim() || '',
    subcategories: Array.isArray(category.subcategories)
      ? category.subcategories
      : String(category.subcategories || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
    is_active: category.is_active ?? true,
    sort_order: Number(category.sort_order) || 0,
  };

  if (category.id) {
    const { data, error } = await client
      .from('grievance_categories')
      .update(payload)
      .eq('id', category.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await client
    .from('grievance_categories')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(categoryId) {
  const client = assertSupabase();
  const { error } = await client
    .from('grievance_categories')
    .delete()
    .eq('id', categoryId);
  if (error) throw error;
}

export async function fetchAllNoticesAdmin() {
  const client = assertSupabase();
  const { data, error } = await client
    .from('community_notices')
    .select('*')
    .order('publish_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function saveNotice(notice, createdBy) {
  const client = assertSupabase();
  const payload = {
    title: notice.title.trim(),
    description: notice.description.trim(),
    notice_type: notice.notice_type || 'Announcement',
    is_important: Boolean(notice.is_important),
    is_published: Boolean(notice.is_published),
    publish_date: notice.publish_date || new Date().toISOString().slice(0, 10),
  };

  if (notice.id) {
    const { data, error } = await client
      .from('community_notices')
      .update(payload)
      .eq('id', notice.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await client
    .from('community_notices')
    .insert({ ...payload, created_by: createdBy })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNotice(noticeId) {
  const client = assertSupabase();
  const { error } = await client.from('community_notices').delete().eq('id', noticeId);
  if (error) throw error;
}

export async function broadcastNotice(noticeId) {
  const client = assertSupabase();
  const { data, error } = await client.rpc('broadcast_important_notice', {
    p_notice_id: noticeId,
  });
  if (error) throw error;
  return data;
}

export async function saveSystemSetting(key, value, description, updatedBy) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('system_settings')
    .upsert(
      { key, value, description, updated_by: updatedBy },
      { onConflict: 'key' }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}
