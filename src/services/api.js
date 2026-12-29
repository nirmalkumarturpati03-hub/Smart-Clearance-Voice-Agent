import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { MINISTRY_BY_ID, getApplicationMeta } from '../data/seedData'

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    )
  }
  return supabase
}

function mapProfileRow(row) {
  if (!row) return null
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    phone: row.phone || '',
    role: row.role,
    businessType: row.business_type || null,
    ministryId: row.ministry_id || null,
    department: row.ministry_id
      ? MINISTRY_BY_ID[row.ministry_id]?.name || row.ministry_id
      : null,
  }
}

function mapApplicationRow(row) {
  const approvals = (row.application_approvals || [])
    .slice()
    .sort((a, b) => a.step_order - b.step_order)
    .map((item) => ({
      id: item.id,
      ministryId: item.ministry_id,
      stepOrder: item.step_order,
      status: item.status,
      note: item.note || '',
      businessReply: item.business_reply || '',
      daysWaiting: item.days_waiting || 0,
      updatedAt: item.updated_at ? item.updated_at.slice(0, 10) : '',
      certificateNo: item.certificate_no || null,
      renewalDate: item.renewal_date || null,
    }))

  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerEmail: row.owner_email,
    companyName: row.company_name,
    sector: row.sector,
    investment: row.investment || '',
    landArea: row.land_area || '',
    workforce: row.workforce || '',
    paymentRef: row.payment_ref || '',
    submittedAt: row.submitted_at || '',
    approvals,
  }
}

// ── Auth ──────────────────────────────────────────────────────────────────

export async function getCurrentSessionUser() {
  if (!isSupabaseConfigured || !supabase) return null
  const { data: sessionData } = await supabase.auth.getSession()
  const authUser = sessionData?.session?.user
  if (!authUser) return null

  const { data: profileRow, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .single()

  if (error || !profileRow) return null
  return mapProfileRow(profileRow)
}

export async function registerBusinessUser({
  fullName,
  phone,
  email,
  businessType,
  password,
}) {
  const client = requireSupabase()
  const normalizedEmail = email.trim().toLowerCase()

  const { data, error } = await client.auth.signUp({
    email: normalizedEmail,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        phone: phone.trim(),
        role: 'business',
        business_type: businessType,
      },
    },
  })

  if (error) return { ok: false, error: error.message }
  if (!data.session) {
    return {
      ok: false,
      error:
        'Account created! Please confirm your email link from your inbox, then sign in.',
    }
  }

  const { data: profileRow } = await client
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  return {
    ok: true,
    user:
      mapProfileRow(profileRow) || {
        id: data.user.id,
        email: normalizedEmail,
        fullName: fullName.trim(),
        phone: phone.trim(),
        role: 'business',
        businessType,
        ministryId: null,
        department: null,
      },
  }
}

export async function authenticateUser(email, password, expectedRole) {
  const client = requireSupabase()
  const normalizedEmail = email.trim().toLowerCase()

  const { data, error } = await client.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  })

  if (error) return { ok: false, error: error.message }

  const { data: profileRow, error: profileError } = await client
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  if (profileError || !profileRow) {
    await client.auth.signOut()
    return {
      ok: false,
      error: 'Profile record not found in Supabase. Ensure public.profiles row exists for this user.',
    }
  }

  if (expectedRole && profileRow.role !== expectedRole) {
    await client.auth.signOut()
    return {
      ok: false,
      error:
        expectedRole === 'officer'
          ? 'This account is not registered as a Ministry Officer.'
          : 'This is a Ministry Officer account. Please use the Ministry Officer login tab.',
    }
  }

  return { ok: true, user: mapProfileRow(profileRow) }
}

export async function signOutUser() {
  if (!isSupabaseConfigured || !supabase) return
  await supabase.auth.signOut()
}

// ── Ministries & Applications ─────────────────────────────────────────────

export async function fetchMinistries() {
  const client = requireSupabase()
  const { data, error } = await client.from('ministries').select('*').order('name')
  if (error) throw error
  return (data || []).map((m) => ({
    id: m.id,
    name: m.name,
    shortCode: m.short_code,
    slaDays: m.sla_days,
  }))
}

export async function fetchApplications() {
  const client = requireSupabase()
  const { data, error } = await client
    .from('applications')
    .select(
      `
      *,
      application_approvals (*)
    `
    )
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data || []).map(mapApplicationRow)
}

export async function submitNewApplication({
  ownerId,
  ownerEmail,
  companyName,
  sector,
  investment,
  landArea,
  workforce,
  ministryIds,
  paymentRef,
}) {
  const client = requireSupabase()
  const appId = `SCVA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`

  const { error: appError } = await client.from('applications').insert({
    id: appId,
    owner_id: ownerId,
    owner_email: ownerEmail,
    company_name: companyName.trim(),
    sector,
    investment,
    land_area: landArea,
    workforce,
    payment_ref: paymentRef,
  })
  if (appError) throw appError

  const approvalRows = ministryIds.map((ministryId, idx) => ({
    application_id: appId,
    ministry_id: ministryId,
    step_order: idx + 1,
    status: 'Pending',
    note: '',
    days_waiting: idx === 0 ? 1 : 0,
  }))

  const { error: stepsError } = await client
    .from('application_approvals')
    .insert(approvalRows)
  if (stepsError) throw stepsError

  const firstName = MINISTRY_BY_ID[ministryIds[0]]?.name || ministryIds[0]
  await createNotification({
    applicationId: appId,
    userId: ownerId,
    title: `Application Submitted — ${appId}`,
    message: `Fee paid (${paymentRef}). Sequential request dispatched first to ${firstName}.`,
    type: 'info',
  })

  return appId
}

export async function actOnApplicationStage({
  app,
  ministryId,
  action,
  note = '',
}) {
  const client = requireSupabase()
  const meta = getApplicationMeta(app)
  if (meta.activeMinistryId !== ministryId) {
    throw new Error('This ministry is not the active sequential stage for this application.')
  }

  const patch = {
    status: action,
    note:
      note.trim() ||
      (action === 'Approved'
        ? 'Reviewed and approved.'
        : action === 'Query'
          ? 'Please provide supporting clarification.'
          : 'Application does not meet department compliance requirements.'),
    updated_at: new Date().toISOString(),
  }

  if (action === 'Approved') {
    const renewal = new Date()
    renewal.setFullYear(renewal.getFullYear() + 2)
    patch.days_waiting = 0
    patch.certificate_no = `${MINISTRY_BY_ID[ministryId]?.shortCode || 'GOV'}/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`
    patch.renewal_date = renewal.toISOString().slice(0, 10)
  } else if (action === 'Query') {
    patch.business_reply = ''
  } else {
    patch.days_waiting = 0
  }

  const { error } = await client
    .from('application_approvals')
    .update(patch)
    .eq('application_id', app.id)
    .eq('ministry_id', ministryId)
  if (error) throw error

  const actorName = MINISTRY_BY_ID[ministryId]?.name || ministryId
  let nextMinistryName = null

  if (action === 'Approved') {
    const nextStep = app.approvals[meta.activeStageIndex + 1]
    if (nextStep) {
      nextMinistryName = MINISTRY_BY_ID[nextStep.ministryId]?.name || nextStep.ministryId
      await client
        .from('application_approvals')
        .update({ days_waiting: 1, updated_at: new Date().toISOString() })
        .eq('application_id', app.id)
        .eq('ministry_id', nextStep.ministryId)
    }
  }

  await createNotification({
    applicationId: app.id,
    userId: app.ownerId || null,
    title:
      action === 'Approved'
        ? `Approved by ${actorName}`
        : action === 'Query'
          ? `Query Raised by ${actorName}`
          : `Rejected by ${actorName} — Process Stopped`,
    message:
      action === 'Approved'
        ? nextMinistryName
          ? `${app.companyName} cleared. Sequential request sent to ${nextMinistryName}.`
          : `${app.companyName} cleared all required ministries!`
        : action === 'Query'
          ? `${app.companyName}: "${patch.note}"`
          : `${app.companyName} halted. Downstream approvals stopped.`,
    type:
      action === 'Approved'
        ? 'approved'
        : action === 'Query'
          ? 'query'
          : 'rejected',
  })
}

export async function replyToQuery({ app, ministryId, replyText }) {
  const client = requireSupabase()
  const { error } = await client
    .from('application_approvals')
    .update({
      status: 'Pending',
      business_reply: replyText.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq('application_id', app.id)
    .eq('ministry_id', ministryId)
  if (error) throw error

  await createNotification({
    applicationId: app.id,
    userId: app.ownerId || null,
    title: `Query Reply Sent — ${app.companyName}`,
    message: `Applicant responded to ${MINISTRY_BY_ID[ministryId]?.name || ministryId}. Ready for re-review.`,
    type: 'info',
  })
}

export async function resubmitRejectedApplication(app) {
  const client = requireSupabase()
  const rejectedItem = app.approvals.find((i) => i.status === 'Rejected')
  if (!rejectedItem) return

  const { error } = await client
    .from('application_approvals')
    .update({
      status: 'Pending',
      note: 'Revised compliance package submitted by applicant.',
      days_waiting: 1,
      updated_at: new Date().toISOString(),
    })
    .eq('application_id', app.id)
    .eq('ministry_id', rejectedItem.ministryId)
  if (error) throw error

  const restartedAt =
    MINISTRY_BY_ID[rejectedItem.ministryId]?.name || rejectedItem.ministryId
  await createNotification({
    applicationId: app.id,
    userId: app.ownerId || null,
    title: `Revised Application Resubmitted`,
    message: `${app.companyName} sent back to ${restartedAt} for review.`,
    type: 'info',
  })
}

// ── Business Profiles (Phase 2) ───────────────────────────────────────────

export async function fetchBusinessProfile(userId) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('business_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    companyName: data.company_name,
    sector: data.sector,
    address: data.address,
    investment: data.investment,
    landDetails: data.land_details,
    workforce: data.workforce,
    updatedAt: data.updated_at,
  }
}

export async function upsertBusinessProfile(userId, profile) {
  const client = requireSupabase()
  const payload = {
    user_id: userId,
    company_name: profile.companyName,
    sector: profile.sector,
    address: profile.address,
    investment: profile.investment,
    land_details: profile.landDetails,
    workforce: profile.workforce,
    updated_at: new Date().toISOString(),
  }
  const { error } = await client.from('business_profiles').upsert(payload)
  if (error) throw error
  return profile
}

// ── Document Vault (Phase 2) ──────────────────────────────────────────────

export async function fetchVaultDocuments(userId) {
  const client = requireSupabase()
  const { data, error } = await client
    .from('vault_documents')
    .select('*')
    .eq('user_id', userId)
  if (error) throw error

  const byDocId = {}
  ;(data || []).forEach((row) => {
    byDocId[row.doc_key] = {
      id: row.doc_key,
      title: row.title,
      category: row.category,
      fileName: row.file_name,
      storagePath: row.storage_path,
      status: row.status,
      savedInVault: row.status === 'Verified',
      reason: row.reason || '',
      verifiedAt: row.verified_at
        ? new Date(row.verified_at).toLocaleDateString('en-IN')
        : '',
    }
  })
  return byDocId
}

export async function upsertVaultDocument(userId, docRecord, file = null) {
  const client = requireSupabase()
  let storagePath = docRecord.storagePath || null

  if (file) {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${userId}/${docRecord.id}-${Date.now()}-${cleanName}`
    const { error: uploadError } = await client.storage
      .from('vault-docs')
      .upload(path, file, { upsert: true })
    if (!uploadError) {
      storagePath = path
    }
  }

  const { error } = await client.from('vault_documents').upsert(
    {
      user_id: userId,
      doc_key: docRecord.id,
      title: docRecord.title,
      category: docRecord.category,
      file_name: docRecord.fileName,
      storage_path: storagePath,
      status: docRecord.status,
      reason: docRecord.reason || '',
      verified_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,doc_key' }
  )
  if (error) throw error

  return { ...docRecord, storagePath }
}

export async function fetchApplicantDocuments(ownerId) {
  if (!ownerId) return []
  const client = requireSupabase()
  const { data, error } = await client
    .from('vault_documents')
    .select('id, doc_key, title, category, file_name, storage_path, status, verified_at')
    .eq('user_id', ownerId)
    .order('category', { ascending: true })
  if (error) throw error

  return (data || []).map((row) => ({
    id: row.id,
    docKey: row.doc_key,
    title: row.title,
    category: row.category,
    fileName: row.file_name,
    storagePath: row.storage_path,
    status: row.status,
    verifiedAt: row.verified_at
      ? new Date(row.verified_at).toLocaleDateString('en-IN')
      : '',
  }))
}

export async function getVaultFileSignedUrl(storagePath, expiresInSeconds = 300) {
  const client = requireSupabase()
  if (!storagePath) {
    throw new Error('No uploaded storage file attached to this document record.')
  }
  const { data, error } = await client.storage
    .from('vault-docs')
    .createSignedUrl(storagePath, expiresInSeconds)
  if (error) throw error
  return data.signedUrl
}

// ── Notifications ─────────────────────────────────────────────────────────

export async function fetchNotifications() {
  if (!isSupabaseConfigured || !supabase) return []
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(30)
  if (error) return []
  return (data || []).map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type,
    createdAt: new Date(n.created_at).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }))
}

export async function createNotification({
  title,
  message,
  type = 'info',
  userId = null,
  applicationId = null,
}) {
  if (!isSupabaseConfigured || !supabase) return
  await supabase.from('notifications').insert({
    user_id: userId,
    application_id: applicationId,
    title,
    message,
    type,
  })
}

// ── Realtime Subscription ─────────────────────────────────────────────────

export function subscribeToUpdates(onChange) {
  if (!isSupabaseConfigured || !supabase) return () => {}
  const channel = supabase
    .channel('scva-live-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'applications' }, onChange)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'application_approvals' },
      onChange
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, onChange)
    .subscribe()

  return () => {
    supabase.removeChannel(channel)
  }
}
