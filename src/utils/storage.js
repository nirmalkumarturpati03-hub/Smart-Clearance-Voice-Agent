import {
  SEED_APPLICATIONS,
  SEED_BUSINESS_USERS,
  PRECREATED_OFFICERS,
} from '../data/seedData'

const KEYS = {
  applications: 'scva_applications_v3',
  businessUsers: 'scva_business_users_v1',
  session: 'scva_session_v1',
}

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function initializeStore() {
  if (!window.localStorage.getItem(KEYS.applications)) {
    safeWrite(KEYS.applications, SEED_APPLICATIONS)
  }
  if (!window.localStorage.getItem(KEYS.businessUsers)) {
    safeWrite(KEYS.businessUsers, SEED_BUSINESS_USERS)
  }
}

export function getApplications() {
  initializeStore()
  const apps = safeRead(KEYS.applications, SEED_APPLICATIONS)
  return Array.isArray(apps) ? apps : SEED_APPLICATIONS
}

export function getBusinessUsers() {
  initializeStore()
  const users = safeRead(KEYS.businessUsers, SEED_BUSINESS_USERS)
  return Array.isArray(users) ? users : SEED_BUSINESS_USERS
}

export function registerBusinessUser({ fullName, phone, email, businessType, password }) {
  const users = getBusinessUsers()
  const normalizedEmail = email.trim().toLowerCase()

  const exists = users.some((u) => u.email.toLowerCase() === normalizedEmail)
  if (exists) {
    return { ok: false, error: 'A business account with this email is already registered.' }
  }

  const officerConflict = PRECREATED_OFFICERS.some(
    (o) => o.email.toLowerCase() === normalizedEmail
  )
  if (officerConflict) {
    return {
      ok: false,
      error: 'This email belongs to a pre-created government account. Please use Ministry Officer login.',
    }
  }

  const newUser = {
    id: `BIZ-${Date.now().toString().slice(-5)}`,
    fullName: fullName.trim(),
    phone: phone.trim(),
    email: normalizedEmail,
    businessType,
    password,
    role: 'business',
    createdAt: new Date().toISOString(),
  }

  const updated = [...users, newUser]
  safeWrite(KEYS.businessUsers, updated)

  const sessionUser = sanitizeUser(newUser)
  saveSession(sessionUser)
  return { ok: true, user: sessionUser }
}

export function authenticateBusinessUser(email, password) {
  const users = getBusinessUsers()
  const normalizedEmail = email.trim().toLowerCase()
  const user = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  )

  if (!user) {
    return {
      ok: false,
      error: 'Invalid email or password. Try the demo investor account or register a new account.',
    }
  }

  const sessionUser = sanitizeUser(user)
  saveSession(sessionUser)
  return { ok: true, user: sessionUser }
}

export function authenticateOfficer(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const officer = PRECREATED_OFFICERS.find(
    (o) => o.email.toLowerCase() === normalizedEmail && o.password === password
  )

  if (!officer) {
    return {
      ok: false,
      error: 'Invalid government credentials. Government accounts are pre-created in the database.',
    }
  }

  const sessionUser = sanitizeUser(officer)
  saveSession(sessionUser)
  return { ok: true, user: sessionUser }
}

function sanitizeUser(user) {
  const { password: _password, ...rest } = user
  return rest
}

export function getSession() {
  return safeRead(KEYS.session, null)
}

export function saveSession(user) {
  safeWrite(KEYS.session, user)
}

export function clearSession() {
  try {
    window.localStorage.removeItem(KEYS.session)
  } catch {
    // Ignore storage errors
  }
}
