import { assertSupabase, supabase } from './supabase';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_ATTACHMENTS_PER_UPLOAD,
  MAX_UPLOAD_SIZE_BYTES,
} from '../utils/constants';

export async function fetchCategories({ includeInactive = false } = {}) {
  const client = assertSupabase();
  let query = client
    .from('grievance_categories')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (!includeInactive) {
    query = query.eq('is_active', true);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function fetchPublicNotices({ limit } = {}) {
  const client = assertSupabase();
  let query = client
    .from('community_notices')
    .select('*')
    .eq('is_published', true)
    .order('is_important', { ascending: false })
    .order('publish_date', { ascending: false })
    .order('created_at', { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function fetchSystemSettings() {
  if (!supabase) return {};
  const { data, error } = await supabase
    .from('system_settings')
    .select('key, value, description');
  if (error) throw error;
  const map = {};
  (data ?? []).forEach((row) => {
    map[row.key] = row.value;
  });
  return map;
}

export async function trackGrievancePublic(grievanceNumber) {
  const client = assertSupabase();
  const { data, error } = await client.rpc('track_grievance_public', {
    p_grievance_number: grievanceNumber.trim().toUpperCase(),
  });
  if (error) throw error;
  return data;
}

export function validateAttachmentFiles(files) {
  if (!files || files.length === 0) return null;
  if (files.length > MAX_ATTACHMENTS_PER_UPLOAD) {
    return `You can upload at most ${MAX_ATTACHMENTS_PER_UPLOAD} photographs at a time.`;
  }
  for (const file of files) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `Unsupported file type (${file.name}). Please upload JPEG, PNG, or WebP images only.`;
    }
    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return `${file.name} exceeds the 5 MB file size limit.`;
    }
  }
  return null;
}

export async function uploadGrievanceAttachments(grievanceId, files, uploadedBy, kind = 'evidence') {
  const client = assertSupabase();
  const uploaded = [];

  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const uniqueName = `${kind}_${crypto.randomUUID()}.${ext}`;
    const storagePath = `${grievanceId}/${uniqueName}`;

    const { error: uploadError } = await client.storage
      .from('grievance-attachments')
      .upload(storagePath, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: meta, error: metaError } = await client
      .from('grievance_attachments')
      .insert({
        grievance_id: grievanceId,
        uploaded_by: uploadedBy,
        storage_path: storagePath,
        file_name: file.name,
        file_type: file.type,
        file_size_bytes: file.size,
        attachment_kind: kind,
      })
      .select()
      .single();

    if (metaError) throw metaError;
    uploaded.push(meta);
  }
  return uploaded;
}

export async function createSignedAttachmentUrl(storagePath, expiresInSeconds = 3600) {
  const client = assertSupabase();
  const { data, error } = await client.storage
    .from('grievance-attachments')
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}

export async function submitGrievance({
  residentId,
  title,
  description,
  categoryId,
  subcategory,
  location,
  priority,
  contactPreference,
  privacyPreference,
  files = [],
}) {
  const client = assertSupabase();

  const fileErr = validateAttachmentFiles(files);
  if (fileErr) throw new Error(fileErr);

  const { data: grievance, error } = await client
    .from('grievances')
    .insert({
      resident_id: residentId,
      title: title.trim(),
      description: description.trim(),
      category_id: categoryId,
      subcategory: subcategory || null,
      location: location.trim(),
      priority,
      status: 'Submitted',
      contact_preference: contactPreference,
      privacy_preference: privacyPreference,
    })
    .select(`
      *,
      category:grievance_categories(id, name, slug)
    `)
    .single();

  if (error) throw error;

  if (files.length > 0) {
    await uploadGrievanceAttachments(grievance.id, files, residentId, 'evidence');
  }

  return grievance;
}

export async function fetchResidentGrievances(residentId) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('grievances')
    .select(`
      *,
      category:grievance_categories(id, name, slug),
      assigned_staff:profiles!grievances_assigned_staff_id_fkey(id, full_name)
    `)
    .eq('resident_id', residentId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchStaffGrievances(staffId) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('grievances')
    .select(`
      *,
      category:grievance_categories(id, name, slug),
      resident:profiles!grievances_resident_id_fkey(id, full_name, house_number, street, phone)
    `)
    .eq('assigned_staff_id', staffId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchAllGrievances() {
  const client = assertSupabase();
  const { data, error } = await client
    .from('grievances')
    .select(`
      *,
      category:grievance_categories(id, name, slug),
      resident:profiles!grievances_resident_id_fkey(id, full_name, email, phone, house_number, street),
      assigned_staff:profiles!grievances_assigned_staff_id_fkey(id, full_name, email)
    `)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchGrievanceDetails(grievanceId) {
  const client = assertSupabase();

  const { data: grievance, error } = await client
    .from('grievances')
    .select(`
      *,
      category:grievance_categories(id, name, slug),
      resident:profiles!grievances_resident_id_fkey(id, full_name, email, phone, house_number, street, verification_status),
      assigned_staff:profiles!grievances_assigned_staff_id_fkey(id, full_name, email, phone)
    `)
    .eq('id', grievanceId)
    .single();
  if (error) throw error;

  const [{ data: updates }, { data: attachments }, { data: feedbackData }, { data: assignments }] =
    await Promise.all([
      client
        .from('grievance_updates')
        .select('*, author:profiles!grievance_updates_updated_by_fkey(full_name, role)')
        .eq('grievance_id', grievanceId)
        .order('created_at', { ascending: true }),
      client
        .from('grievance_attachments')
        .select('*')
        .eq('grievance_id', grievanceId)
        .order('created_at', { ascending: true }),
      client
        .from('feedback')
        .select('*')
        .eq('grievance_id', grievanceId)
        .maybeSingle(),
      client
        .from('grievance_assignments')
        .select('*, staff:profiles!grievance_assignments_staff_id_fkey(full_name), assigner:profiles!grievance_assignments_assigned_by_fkey(full_name)')
        .eq('grievance_id', grievanceId)
        .order('assigned_at', { ascending: false }),
    ]);

  // Attach short-lived signed URLs for private storage images
  const attachmentsWithUrls = await Promise.all(
    (attachments ?? []).map(async (att) => {
      try {
        const signedUrl = await createSignedAttachmentUrl(att.storage_path, 3600);
        return { ...att, signedUrl };
      } catch {
        return { ...att, signedUrl: null };
      }
    })
  );

  return {
    grievance,
    updates: updates ?? [],
    attachments: attachmentsWithUrls,
    feedback: feedbackData ?? null,
    assignments: assignments ?? [],
  };
}

export async function updateGrievanceStatus({
  grievanceId,
  oldStatus,
  newStatus,
  updatedBy,
  remarks,
  resolutionSummary,
  isPublic = true,
  files = [],
  attachmentKind = 'resolution',
}) {
  const client = assertSupabase();

  const fileErr = validateAttachmentFiles(files);
  if (fileErr) throw new Error(fileErr);

  const updatePayload = { status: newStatus };
  if (resolutionSummary !== undefined) {
    updatePayload.resolution_summary = resolutionSummary.trim() || null;
  }

  const { data: updated, error } = await client
    .from('grievances')
    .update(updatePayload)
    .eq('id', grievanceId)
    .select()
    .single();
  if (error) throw error;

  const { error: logError } = await client.from('grievance_updates').insert({
    grievance_id: grievanceId,
    updated_by: updatedBy,
    old_status: oldStatus,
    new_status: newStatus,
    remarks: remarks?.trim() || `Status updated to ${newStatus}.`,
    is_public: isPublic,
  });
  if (logError) throw logError;

  if (files.length > 0) {
    await uploadGrievanceAttachments(grievanceId, files, updatedBy, attachmentKind);
  }

  return updated;
}

export async function reopenGrievance(grievanceId, reason) {
  const client = assertSupabase();
  const { data, error } = await client.rpc('reopen_grievance', {
    p_grievance_id: grievanceId,
    p_reason: reason.trim(),
  });
  if (error) throw error;
  return data;
}

export async function submitFeedback({ grievanceId, residentId, rating, comments }) {
  const client = assertSupabase();
  const { data, error } = await client
    .from('feedback')
    .insert({
      grievance_id: grievanceId,
      resident_id: residentId,
      rating,
      comments: comments?.trim() || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
