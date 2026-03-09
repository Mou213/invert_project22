import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieSession from 'cookie-session'
import fetch from 'node-fetch'
import { getUserRecord, setDiscordLinked, setSteamLinked, getLinkStatus } from './userStore.js'

const app = express()

const PORT = Number(process.env.API_PORT || process.env.PORT || 3002)
const FRONTEND_ORIGIN = String(process.env.FRONTEND_ORIGIN || 'http://localhost:9001')
const CLIENT_ID = String(process.env.DISCORD_CLIENT_ID || '')
const CLIENT_SECRET = String(process.env.DISCORD_CLIENT_SECRET || '')
const REDIRECT_URI = String(process.env.DISCORD_REDIRECT_URI || `http://localhost:${PORT}/auth/discord/callback`)
const STEAM_REDIRECT_URI = String(process.env.STEAM_REDIRECT_URI || `http://localhost:${PORT}/auth/steam/callback`)
const SESSION_SECRET = String(process.env.SESSION_SECRET || 'CHANGE_ME_DEV')
const GUILD_ID = String(process.env.DISCORD_GUILD_ID || '')
const BOT_TOKEN = String(process.env.DISCORD_BOT_TOKEN || '')
const ROLE_SUPERADMIN = String(process.env.DISCORD_ROLE_SUPERADMIN || '')
const ROLE_ADMIN = String(process.env.DISCORD_ROLE_ADMIN || '')
const ROLE_MANAGER = String(process.env.DISCORD_ROLE_MANAGER || '')
const ROLE_WHITELIST = String(process.env.DISCORD_ROLE_WHITELIST || '')
const APPLICATIONS_CHANNEL = String(process.env.DISCORD_APPLICATIONS_CHANNEL || '')
const DEV_UPDATES_CHANNEL = String(process.env.DISCORD_DEVUPDATES_CHANNEL || '')
const FIVEM_SERVER_CODE = String(process.env.FIVEM_SERVER_CODE || 'g6p7lm')
const ROLE_DEVELOPER = String(process.env.DISCORD_ROLE_DEVELOPER || '1477767000368615486')

app.use(cors({
  origin: (origin, cb) => {
    const o = String(origin || '')
    const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(o)
    const isAllowedDomain = /(^https?:\/\/([^/]+\.)?eclipseroleplay\.dk$)/i.test(o)
    const ok = isLocalhost || isAllowedDomain || o === FRONTEND_ORIGIN
    cb(null, ok)
  },
  credentials: true,
}))
app.use(express.json())
app.use(cookieSession({
  name: 'session',
  keys: [SESSION_SECRET],
  sameSite: 'lax',
  secure: false,
}))

app.get('/auth/discord', (req, res) => {
  const realm = FRONTEND_ORIGIN.replace(/\/$/, '')
  const redirectTarget = String(req.query.redirect || '')
  if (redirectTarget) {
    try {
      const u = new URL(redirectTarget)
      const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u.origin)
      const matchesFrontend = u.origin === realm
      if (isLocal || matchesFrontend) {
        req.session.discordRedirect = u.toString()
      }
    } catch {}
  }
  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: 'identify',
    prompt: 'consent',
  })
  res.redirect(`https://discord.com/api/oauth2/authorize?${params.toString()}`)
})

app.get('/auth/steam', requireAuth, (req, res) => {
  const frontendRealm = FRONTEND_ORIGIN.replace(/\/$/, '')
  let steamRealm = frontendRealm
  try {
    steamRealm = new URL(STEAM_REDIRECT_URI).origin
  } catch {}
  const redirectTarget = String(req.query.redirect || '')
  if (redirectTarget) {
    try {
      const u = new URL(redirectTarget)
      const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(u.origin)
      const matchesFrontend = u.origin === frontendRealm
      if (isLocal || matchesFrontend) {
        req.session.steamRedirect = u.toString()
      }
    } catch {}
  }
  const params = new URLSearchParams({
    'openid.ns': 'http://specs.openid.net/auth/2.0',
    'openid.mode': 'checkid_setup',
    'openid.return_to': STEAM_REDIRECT_URI,
    'openid.realm': steamRealm,
    'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
    'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
  })
  res.redirect(`https://steamcommunity.com/openid/login?${params.toString()}`)
})

app.get('/auth/steam/callback', requireAuth, async (req, res) => {
  try {
    const q = req.query || {}
    const verify = new URLSearchParams()
    for (const [k, v] of Object.entries(q)) {
      if (k.startsWith('openid.')) verify.set(k, String(v))
    }
    verify.set('openid.mode', 'check_authentication')
    const r = await fetch('https://steamcommunity.com/openid/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: verify.toString(),
    })
    const text = await r.text()
    const valid = /is_valid\s*:\s*true/i.test(text)
    if (!valid) {
      res.status(401).json({ error: 'steam_invalid' })
      return
    }
    const claimed = String(q['openid.claimed_id'] || '')
    const m = claimed.match(/\/openid\/id\/(\d+)\b/)
    const steamId = m ? m[1] : ''
    if (!steamId) {
      res.status(400).json({ error: 'steam_id_parse_failed' })
      return
    }
    req.session.user = { ...req.session.user, steamId }
    // Persist steam link
    setSteamLinked(req.session.user.id, steamId)
    const target = req.session.steamRedirect || (FRONTEND_ORIGIN.replace(/\/$/, '') + '/dashboard')
    req.session.steamRedirect = undefined
    res.redirect(target)
  } catch (e) {
    res.status(500).json({ error: 'steam_callback_error', details: String(e) })
  }
})

// removed manual steam link endpoint

app.get('/auth/discord/callback', async (req, res) => {
  const code = String(req.query.code || '')
  if (!code) {
    res.status(400).json({ error: 'missing_code' })
    return
  }
  try {
    const body = new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
    })
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
    const tokenJson = await tokenRes.json()
    if (!tokenRes.ok) {
      res.status(401).json({ error: 'token_exchange_failed', details: tokenJson })
      return
    }
    const access = String(tokenJson.access_token || '')
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${access}` },
    })
    const user = await userRes.json()
    if (!userRes.ok) {
      res.status(401).json({ error: 'user_fetch_failed', details: user })
      return
    }
    req.session.user = {
      id: String(user.id || ''),
      username: String(user.username || ''),
      avatarUrl: user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` : null,
    }
    // Persist discord link
    setDiscordLinked(String(user.id || ''), String(user.username || ''), req.session.user.avatarUrl)
    const target = req.session.discordRedirect || (FRONTEND_ORIGIN.replace(/\/$/, '') + '/')
    req.session.discordRedirect = undefined
    res.redirect(target)
  } catch (e) {
    res.status(500).json({ error: 'callback_error', details: String(e) })
  }
})

app.post('/auth/logout', (req, res) => {
  req.session = null
  res.json({ ok: true })
})

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'invert-api' })
})

const PERMS = [
  'admin.access',
  'admin.roles.manage',
  'admin.logs.view',
  'admin.players.view',
  'admin.players.support',
  'admin.players.kick',
  'admin.players.ban',
  'admin.players.give',
]

const rolePermissions = new Map()
const auditLogs = []
const openConfig = {
  allowlist: true,
  staff: true,
  contentcreator: true,
  police: true,
  ambulance: true,
  gang: true,
  firma: true,
}
const applications = []
const devUpdates = []

function seedDefaults() {
  const all = [...PERMS]
  const admin = [
    'admin.access',
    'admin.roles.manage',
    'admin.logs.view',
    'admin.players.view',
    'admin.players.support',
    'admin.players.kick',
    'admin.players.ban',
    'admin.players.give',
  ]
  const manager = [...all]
  if (ROLE_SUPERADMIN && !rolePermissions.has(ROLE_SUPERADMIN)) rolePermissions.set(ROLE_SUPERADMIN, all)
  if (ROLE_ADMIN && !rolePermissions.has(ROLE_ADMIN)) rolePermissions.set(ROLE_ADMIN, admin)
  if (ROLE_MANAGER && !rolePermissions.has(ROLE_MANAGER)) rolePermissions.set(ROLE_MANAGER, manager)
}
seedDefaults()

function unionPermissions(roleIds) {
  const out = new Set()
  for (const r of roleIds) {
    const arr = rolePermissions.get(r) || []
    for (const p of arr) out.add(String(p))
  }
  return Array.from(out)
}

async function fetchMemberRoles(userId) {
  if (!GUILD_ID || !BOT_TOKEN) return []
  const r = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/members/${userId}`, {
    headers: { Authorization: `Bot ${BOT_TOKEN}` },
  })
  if (!r.ok) return []
  const j = await r.json()
  const roles = Array.isArray(j.roles) ? j.roles.map((x) => String(x)) : []
  return roles
}

function requireAuth(req, res, next) {
  const u = req.session?.user || null
  if (!u) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  next()
}

function requirePermission(perm) {
  return async (req, res, next) => {
    const u = req.session?.user || null
    if (!u) {
      res.status(401).json({ error: 'unauthorized' })
      return
    }
    const roles = await fetchMemberRoles(u.id)
    const perms = unionPermissions(roles)
    const hasAccess = perms.includes('admin.access')
    if (!hasAccess) {
      res.status(403).json({ error: 'forbidden' })
      return
    }
    const ok = perms.includes(perm)
    if (!ok) {
      res.status(403).json({ error: 'forbidden' })
      return
    }
    req.auth = { roles, permissions: perms, isAdmin: hasAccess }
    next()
  }
}

let systemStatus = {
  active: false,
  title: "Service Ude af Drift",
  message: "Vi undersøger i øjeblikket problemer med hjemmesiden.",
  type: "investigating", // investigating, identified, monitoring, resolved
  pages: {
    "/": false,
    "/ansogninger": false,
    "/dashboard": false,
    "/fivem": false
  },
  updated_at: new Date().toISOString(),
  activated_by: null,
  activated_by_avatar: null
}

app.get('/api/system/incident', (req, res) => {
  res.json({ status: systemStatus })
})

// Public endpoint for automatic error reporting from frontend
app.post('/api/system/incident', express.json(), (req, res) => {
  // Allow automatic incident creation from frontend error monitor
  if (req.body.active !== undefined) systemStatus.active = !!req.body.active
  if (req.body.title) systemStatus.title = String(req.body.title)
  if (req.body.message) systemStatus.message = String(req.body.message)
  if (req.body.type) systemStatus.type = String(req.body.type)
  
  if (req.body.pages && typeof req.body.pages === 'object') {
    systemStatus.pages = { ...systemStatus.pages, ...req.body.pages }
  }

  systemStatus.updated_at = new Date().toISOString()
  
  // Set as automatic system activation
  if (systemStatus.active) {
    systemStatus.activated_by = 'Automatisk System'
    systemStatus.activated_by_avatar = null
    
    // Send Discord DM alert
    sendIncidentAlertDM(systemStatus, req.body.errorDetails || '').catch(() => {})
  }
  
  // Log as system action (no user)
  logAction({ id: 'system', username: 'ErrorMonitor' }, 'system.incident.auto', 'system', 'core', { ...systemStatus })
  res.json({ status: systemStatus })
})

app.post('/api/admin/system/incident', requireManager, express.json(), (req, res) => {
  const wasActive = systemStatus.active
  
  // Update global status properties if provided
  if (req.body.active !== undefined) systemStatus.active = !!req.body.active
  if (req.body.title) systemStatus.title = String(req.body.title)
  if (req.body.message) systemStatus.message = String(req.body.message)
  if (req.body.type) systemStatus.type = String(req.body.type)
  
  // Update pages if provided
  if (req.body.pages && typeof req.body.pages === 'object') {
    systemStatus.pages = { ...systemStatus.pages, ...req.body.pages }
  }

  systemStatus.updated_at = new Date().toISOString()
  
  // Track who activated/deactivated the incident
  const user = req.session?.user
  if (user) {
    systemStatus.activated_by = user.username || 'Manager'
    systemStatus.activated_by_avatar = user.avatarUrl || null
  }
  
  // Send Discord DM alert when incident is activated (manual)
  if (!wasActive && systemStatus.active) {
    sendIncidentAlertDM(systemStatus, 'Manuelt aktiveret af ' + (user?.username || 'Manager')).catch(() => {})
  }
  
  logAction(req.session?.user, 'system.incident.update', 'system', 'core', { ...systemStatus })
  res.json({ status: systemStatus })
})

app.get('/api/me', async (req, res) => {
  const u = req.session?.user || null
  if (!u) {
    res.status(401).json({ user: null })
    return
  }
  const link = getLinkStatus(u.id)
  const roles = await fetchMemberRoles(u.id)
  const perms = unionPermissions(roles)
  const isAdmin = perms.includes('admin.access')
  const isWhitelisted = !!(ROLE_WHITELIST && roles.includes(ROLE_WHITELIST))
  const isSuperAdmin = !!(ROLE_SUPERADMIN && roles.includes(ROLE_SUPERADMIN))
  const isManager = !!(ROLE_MANAGER && roles.includes(ROLE_MANAGER))
  const isDeveloper = !!(ROLE_DEVELOPER && roles.includes(ROLE_DEVELOPER))
  const canReviewSlugs = isAdmin ? ['allowlist','staff','contentcreator','police','ambulance','gang','firma'] : []
  const canManageSlugs = perms.includes('admin.roles.manage') ? ['allowlist','staff','contentcreator','police','ambulance','gang','firma'] : []
  const steamLinked = !!(u?.steamId || link.steamId || link.steamLinked)
  const discordLinked = !!link.discordLinked
  res.json({ user: { ...u, roles, permissions: perms, isAdmin, isWhitelisted, isSuperAdmin, isManager, isDeveloper, canReviewSlugs, canManageSlugs, steamId: u?.steamId || link.steamId || null, steamLinked, discordLinked } })
})

app.get('/api/me/roles', requireAuth, async (req, res) => {
  try {
    const u = req.session?.user
    const ids = await fetchMemberRoles(u.id)
    if (!GUILD_ID || !BOT_TOKEN) {
      res.json({ roles: ids.map((id) => ({ id, name: id })) })
      return
    }
    const r = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/roles`, {
      headers: { Authorization: `Bot ${BOT_TOKEN}` },
    })
    const data = r.ok ? await r.json().catch(() => []) : []
    const map = new Map(
      Array.isArray(data)
        ? data.map((x) => [String(x.id), { name: String(x.name), position: Number(x.position || 0) }])
        : []
    )
    const list = ids
      .map((id) => {
        const meta = map.get(id)
        return { id, name: meta?.name || id, position: meta?.position ?? -1 }
      })
      .sort((a, b) => b.position - a.position)
      .map(({ id, name }) => ({ id, name }))
    res.json({ roles: list })
  } catch {
    res.json({ roles: [] })
  }
})

function logAction(actor, action, targetType, targetId, meta) {
  const ts = new Date().toISOString()
  auditLogs.push({
    id: auditLogs.length + 1,
    ts,
    actor_discord_id: actor?.id || null,
    actor_username: actor?.username || null,
    action,
    target_type: targetType || null,
    target_id: targetId || null,
    meta: meta ? JSON.stringify(meta) : null,
  })
}

async function sendDevUpdateToDiscord(item) {
  const channelId = DEV_UPDATES_CHANNEL || APPLICATIONS_CHANNEL
  if (!BOT_TOKEN || !channelId) return false
  const payload = {
    embeds: [
      {
        title: item.title,
        description: String(item.content || '').slice(0, 4000),
        color: 5793266,
        timestamp: item.ts,
        author: item.author_username ? { name: item.author_username } : undefined,
      },
    ],
  }
  const r = await fetch(`https://discord.com/api/channels/${channelId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bot ${BOT_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return r.ok
}

async function sendApplicationNotice(action, item, actor, extra = {}) {
  // No-op: Vi skriver ikke længere i kanaler; kun DM til brugeren
  return false
}
async function sendApplicationReceiptDM(item) {
  return
}
app.get('/api/admin/roles', requirePermission('admin.roles.manage'), async (req, res) => {
  if (!GUILD_ID || !BOT_TOKEN) {
    res.status(400).json({ error: 'missing_guild_or_bot' })
    return
  }
  const r = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/roles`, {
    headers: { Authorization: `Bot ${BOT_TOKEN}` },
  })
  if (!r.ok) {
    res.status(500).json({ error: 'discord_roles_fetch_failed' })
    return
  }
  const data = await r.json()
  const list = Array.isArray(data) ? data.map((x) => ({ id: String(x.id), name: String(x.name) })) : []
  res.json({ roles: list })
})

app.get('/api/admin/roles/permissions', requirePermission('admin.roles.manage'), (req, res) => {
  const mapping = {}
  for (const [roleId, perms] of rolePermissions.entries()) {
    mapping[roleId] = perms
  }
  res.json({ mapping })
})

app.put('/api/admin/roles/:roleId/permissions', requirePermission('admin.roles.manage'), express.json(), (req, res) => {
  const roleId = String(req.params.roleId || '')
  const incoming = Array.isArray(req.body?.permissions) ? req.body.permissions.map((x) => String(x)) : []
  const valid = incoming.every((p) => PERMS.includes(p))
  if (!roleId || !valid) {
    res.status(400).json({ error: 'invalid_permissions' })
    return
  }
  rolePermissions.set(roleId, incoming)
  logAction(req.session?.user, 'role_permissions.update', 'role', roleId, { permissions: incoming })
  res.json({ ok: true })
})

app.get('/api/admin/logs', requirePermission('admin.logs.view'), (req, res) => {
  const limit = Math.max(1, Math.min(200, Number(req.query.limit || 50)))
  const offset = Math.max(0, Number(req.query.offset || 0))
  const action = String(req.query.action || '')
  const q = String(req.query.q || '').trim().toLowerCase()
  let list = auditLogs.slice().sort((a, b) => b.id - a.id)
  if (action) list = list.filter((x) => x.action === action)
  if (q) {
    list = list.filter((x) => {
      const s = `${x.actor_username || ''} ${x.action} ${x.target_id || ''} ${x.meta || ''}`.toLowerCase()
      return s.includes(q)
    })
  }
  const total = list.length
  const items = list.slice(offset, offset + limit)
  res.json({ items, total })
})

import * as game from './gameAdapter.js'

let serverDevMode = false

function requireBodyReason(req, res, next) {
  const reason = String(req.body?.reason || '').trim()
  if (reason.length < 3) {
    res.status(400).json({ error: 'invalid_reason' })
    return
  }
  req.body.reason = reason
  next()
}

app.get('/api/admin/players', requireManager, async (req, res) => {
  const list = await game.listPlayers()
  res.json({ players: list })
})

app.get('/api/admin/fivem/logs', requireManager, async (req, res) => {
  const logs = await game.fetchLogs()
  res.json({ logs })
})

app.post('/api/admin/fivem/logs/clear', requireManager, async (req, res) => {
  await game.clearLogs()
  logAction(req.session?.user, 'fivem.logs.clear', 'server', 'logs', {})
  res.json({ ok: true })
})

app.post('/api/admin/players/:id/support', requireManager, express.json(), requireBodyReason, async (req, res) => {
  const id = String(req.params.id || '')
  const reason = String(req.body.reason)
  await game.callSupport(id, reason)
  logAction(req.session?.user, 'player.support', 'player', id, { reason })
  res.json({ ok: true })
})

app.get('/api/server/status', async (req, res) => {
  if (serverDevMode) {
    res.json({ status: 'development', devMode: true, playersOnline: 0 })
    return
  }
  try {
    const url = `https://servers-frontend.fivem.net/api/servers/single/${FIVEM_SERVER_CODE}`
    const r = await fetch(url, { headers: { Accept: 'application/json' } })
    const j = await r.json().catch(() => null)
    const clients =
      (j && typeof j?.Data?.clients === 'number' && j.Data.clients) ||
      (j && typeof j?.clients === 'number' && j.clients) ||
      (j && typeof j?.data?.clients === 'number' && j.data.clients) ||
      0
    const maxClients =
      (j && typeof j?.Data?.sv_maxclients === 'number' && j.Data.sv_maxclients) ||
      (j && typeof j?.sv_maxclients === 'number' && j.sv_maxclients) ||
      (j && typeof j?.data?.sv_maxclients === 'number' && j.data.sv_maxclients) ||
      128
    const online = r.ok && j && (j.Data || j.data)
    res.json({ status: online ? 'online' : 'offline', devMode: false, playersOnline: clients, maxClients })
  } catch {
    res.json({ status: 'offline', devMode: false, playersOnline: 0, maxClients: 128 })
  }
})

app.post('/api/admin/server/dev-mode', requireManager, express.json(), (req, res) => {
  const enabled = !!req.body?.enabled
  serverDevMode = enabled
  logAction(req.session?.user, 'server.dev_mode.toggle', 'server', 'core', { enabled })
  res.json({ devMode: serverDevMode })
})

app.get('/api/dev/updates', async (req, res) => {
  const limit = Math.max(1, Math.min(200, Number(req.query.limit || 50)))
  const offset = Math.max(0, Number(req.query.offset || 0))
  const discordActive = !!(BOT_TOKEN && (DEV_UPDATES_CHANNEL || APPLICATIONS_CHANNEL))
  if (discordActive) {
    res.json({ items: [], total: 0 })
    return
  }
  const items = devUpdates.slice().sort((a, b) => b.id - a.id).slice(offset, offset + limit)
  res.json({ items, total: devUpdates.length })
})

app.post('/api/dev/updates', requireDeveloper, express.json(), (req, res) => {
  const title = String(req.body?.title || '').trim()
  const content = String(req.body?.content || '').trim()
  if (title.length < 3 || content.length < 3) {
    res.status(400).json({ error: 'invalid_title_or_content' })
    return
  }
  const id = devUpdates.length + 1
  const ts = new Date().toISOString()
  const u = req.session?.user
  const item = { id, ts, title, content, author_id: u?.id || null, author_username: u?.username || null }
  const discordActive = !!(BOT_TOKEN && (DEV_UPDATES_CHANNEL || APPLICATIONS_CHANNEL))
  if (discordActive) {
    sendDevUpdateToDiscord(item).catch(() => {})
    logAction(u, 'dev.update.create', 'dev_update', String(id), { title, channel: DEV_UPDATES_CHANNEL || APPLICATIONS_CHANNEL })
    res.json({ ok: true, item, postedToDiscord: true })
    return
  }
  devUpdates.push(item)
  logAction(u, 'dev.update.create', 'dev_update', String(id), { title })
  res.json({ ok: true, item })
})

app.get('/api/discord/members', async (req, res) => {
  try {
    const raw = String(req.query.ids || '').trim()
    if (!raw) {
      res.json({ items: [] })
      return
    }
    if (!GUILD_ID || !BOT_TOKEN) {
      res.status(400).json({ error: 'missing_guild_or_bot' })
      return
    }
    const ids = Array.from(new Set(raw.split(',').map((x) => x.trim()).filter((x) => x)))
    const out = []
    for (const id of ids) {
      const r = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/members/${id}`, {
        headers: { Authorization: `Bot ${BOT_TOKEN}` },
      })
      if (!r.ok) continue
      const j = await r.json().catch(() => null)
      const u = j?.user || null
      const username = (u && (u.global_name || u.username)) || null
      const avatar = u?.avatar || null
      const avatarUrl = avatar ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png?size=128` : null
      const roles = j?.roles || []
      
      // Get role names
      const roleRes = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/roles`, {
        headers: { Authorization: `Bot ${BOT_TOKEN}` },
      })
      const allRoles = await roleRes.json().catch(() => [])
      
      const roleObjects = roles.map(rid => {
        const r = allRoles.find(ar => ar.id === rid)
        return r ? { name: r.name, color: r.color } : null
      }).filter(r => r)

      out.push({ id, username, avatarUrl, roles: roleObjects })
    }
    res.json({ items: out })
  } catch {
    res.status(500).json({ error: 'discord_fetch_failed' })
  }
})

app.post('/api/admin/players/:id/kick', requireManager, express.json(), requireBodyReason, async (req, res) => {
  const id = String(req.params.id || '')
  const reason = String(req.body.reason)
  try {
    await game.kickPlayer(id, reason)
    logAction(req.session?.user, 'player.kick', 'player', id, { reason })
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/players/:id/ban', requireManager, express.json(), requireBodyReason, async (req, res) => {
  const id = String(req.params.id || '')
  const reason = String(req.body.reason)
  const permanent = !!req.body?.permanent
  const durationMinutes = Number(req.body?.durationMinutes || 0)
  if (!permanent && !(durationMinutes > 0)) {
    res.status(400).json({ error: 'invalid_ban_duration' })
    return
  }
  try {
    await game.banPlayer(id, reason, permanent ? null : durationMinutes)
    logAction(req.session?.user, 'player.ban', 'player', id, { reason, permanent, durationMinutes })
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/players/:id/give', requireManager, express.json(), requireBodyReason, async (req, res) => {
  const id = String(req.params.id || '')
  const reason = String(req.body.reason)
  const item = String(req.body?.item || '').trim()
  const amount = Number(req.body?.amount || 0)
  if (!item || !(amount > 0)) {
    res.status(400).json({ error: 'invalid_item_or_amount' })
    return
  }
  try {
    await game.giveItem(id, item, amount, reason)
    logAction(req.session?.user, 'player.give', 'player', id, { reason, item, amount })
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/my-application-status', requireAuth, (req, res) => {
  const u = req.session?.user
  const active = applications.filter((a) => a.user_id === u.id && (a.status === 'pending' || a.status === 'in_review')).map((a) => a.type)
  res.json({ activeTypes: Array.from(new Set(active)) })
})

app.get('/api/applications/open-config', requireAuth, (req, res) => {
  res.json({ open: openConfig })
})

function requireManager(req, res, next) {
  const u = req.session?.user || null
  if (!u) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  fetchMemberRoles(u.id).then((roles) => {
    const isManager = !!(ROLE_MANAGER && roles.includes(ROLE_MANAGER))
    if (!isManager) {
      res.status(403).json({ error: 'forbidden' })
      return
    }
    next()
  }).catch(() => res.status(500).json({ error: 'roles_fetch_failed' }))
}

function requireDeveloper(req, res, next) {
  const u = req.session?.user || null
  if (!u) {
    res.status(401).json({ error: 'unauthorized' })
    return
  }
  fetchMemberRoles(u.id).then((roles) => {
    const isDev = !!(ROLE_DEVELOPER && roles.includes(ROLE_DEVELOPER))
    if (!isDev) {
      res.status(403).json({ error: 'forbidden' })
      return
    }
    next()
  }).catch(() => res.status(500).json({ error: 'roles_fetch_failed' }))
}

app.post('/api/applications/open-config/:slug', requireManager, express.json(), (req, res) => {
  const slug = String(req.params.slug || '')
  const val = !!req.body?.open
  if (!slug) {
    res.status(400).json({ error: 'invalid_slug' })
    return
  }
  openConfig[slug] = val
  logAction(req.session?.user, 'applications.open.toggle', 'application_type', slug, { open: val })
  res.json({ open: val })
})

app.post('/api/applications', requireAuth, express.json(), async (req, res) => {
  const u = req.session?.user
  const type = String(req.body?.type || '')
  const answers = req.body?.answers || {}
  if (!type) {
    res.status(400).send('invalid_type')
    return
  }
  // Check both session and userStore for steamId
  const link = getLinkStatus(u.id)
  const steamId = u?.steamId || link.steamId
  if (!steamId) {
    res.status(400).send('requires_steam')
    return
  }
  const isOpen = !!openConfig[type]
  if (!isOpen) {
    res.status(400).send('closed')
    return
  }
  const needsWhitelist = type !== 'allowlist'
  const roles = await fetchMemberRoles(u.id)
  const hasWL = !!(ROLE_WHITELIST && roles.includes(ROLE_WHITELIST))
  if (needsWhitelist && !hasWL) {
    console.log(`User ${u.id} missing whitelist. Has roles:`, roles, 'Need:', ROLE_WHITELIST)
    res.status(400).send('requires_allowlist')
    return
  }
  const hasActive = applications.some((a) => a.user_id === u.id && a.type === type && (a.status === 'pending' || a.status === 'in_review'))
  if (hasActive) {
    res.status(409).send('already_active')
    return
  }
  const now = new Date().toISOString()
  const id = applications.length + 1
  const item = { id, user_id: u.id, username: u.username, type, created_at: now, updated_at: now, status: 'pending', answers }
  applications.push(item)
  logAction(u, 'application.create', 'application', String(id), { type })
  sendApplicationReceiptDM(item).catch(() => {})
  res.json({ ok: true, id })
})

app.get('/api/my-applications', requireAuth, (req, res) => {
  const u = req.session?.user
  const list = applications
    .filter((a) => a.user_id === u.id)
    .map((a) => ({ id: a.id, type: a.type, status: a.status, created_at: a.created_at, updated_at: a.updated_at }))
    .sort((a, b) => b.id - a.id)
  res.json({ items: list })
})

app.get('/api/dashboard/summary', requireAuth, (req, res) => {
  const u = req.session?.user
  const mine = applications.filter((a) => a.user_id === u.id)
  const total = mine.length
  const approved = mine.filter((a) => a.status === 'approved').length
  const pending = mine.filter((a) => a.status === 'pending').length
  const interview = mine.filter((a) => a.status === 'in_review').length
  res.json({ total, approved, pending, interview })
})
app.get('/api/admin/applications', requirePermission('admin.access'), (req, res) => {
  const items = applications.slice().sort((a, b) => b.id - a.id)
  res.json({ items })
})

app.get('/api/admin/applications/:id', requirePermission('admin.access'), (req, res) => {
  const id = Number(req.params.id || 0)
  const item = applications.find((a) => a.id === id) || null
  if (!item) {
    res.status(404).json({ error: 'not_found' })
    return
  }
  res.json({ item })
})

async function addWhitelistRole(userId) {
  if (!GUILD_ID || !BOT_TOKEN || !ROLE_WHITELIST) return false
  const r = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/members/${userId}/roles/${ROLE_WHITELIST}`, {
    method: 'PUT',
    headers: { Authorization: `Bot ${BOT_TOKEN}` },
  })
  return r.status === 204
}

app.post('/api/admin/applications/:id/action', requirePermission('admin.access'), express.json(), async (req, res) => {
  const id = Number(req.params.id || 0)
  const action = String(req.body?.action || '')
  const item = applications.find((a) => a.id === id) || null
  if (!item) {
    res.status(404).json({ error: 'not_found' })
    return
  }
  const now = new Date().toISOString()
  if (action === 'approve') {
    item.status = 'approved'
    item.updated_at = now
    if (item.type === 'allowlist') await addWhitelistRole(item.user_id)
  } else if (action === 'reject') {
    item.status = 'rejected'
    item.updated_at = now
  } else if (action === 'interview') {
    item.status = 'in_review'
    item.updated_at = now
  } else {
    res.status(400).json({ error: 'invalid_action' })
    return
  }
  const extra = {
    note: String(req.body?.note || ''),
    interviewAt: String(req.body?.interviewAt || ''),
  }
  logAction(req.session?.user, 'application.' + action, 'application', String(id), { type: item.type, ...extra })
  await sendApplicationNotice(action, item, req.session?.user, extra)
  await sendApplicationStatusDM(action, item, extra)
  res.json({ ok: true, status: item.status })
})

async function sendApplicationStatusDM(action, item, extra = {}) {
  if (!BOT_TOKEN) return
  try {
    const r = await fetch('https://discord.com/api/users/@me/channels', {
      method: 'POST',
      headers: { Authorization: `Bot ${BOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: item.user_id }),
    })
    if (!r.ok) return
    const ch = await r.json()
    const typeNameMap = {
      allowlist: 'Whitelist Ansøgning',
      staff: 'Staff Ansøgning',
      contentcreator: 'Content Creator Ansøgning',
      police: 'Politi Ansøgning',
      ambulance: 'Ambulance Ansøgning',
      gang: 'Bande Ansøgning',
      firma: 'Firma Ansøgning',
    }
    const statusText =
      action === 'approve' ? 'Godkendt' : action === 'reject' ? 'Afvist' : action === 'interview' ? 'Indkaldt til samtale' : action
    const color =
      action === 'approve' ? 5793266 : action === 'reject' ? 15548997 : action === 'interview' ? 16776960 : 5793266
    
    const title =
      action === 'approve' ? '🎉 Din ansøgning er godkendt' :
      action === 'reject' ? '❌ Din ansøgning er afvist' :
      action === 'interview' ? '📅 Du er indkaldt til samtale' : 'Status opdatering'

    const fields = [
      { name: 'Type', value: typeNameMap[item.type] || item.type, inline: true },
      { name: 'Status', value: statusText, inline: true },
    ]
    if (action === 'interview' && extra.interviewAt) {
      fields.push({ name: 'Tidspunkt', value: String(extra.interviewAt), inline: false })
    }
    if (extra.note) {
      fields.push({ name: 'Note fra staff', value: String(extra.note).slice(0, 1024), inline: false })
    }

    const embed = {
      title,
      description: `Hej ${item.username},\n\nVi har opdateret status på din ansøgning.\n\nSe detaljer på hjemmesiden: ${FRONTEND_ORIGIN}/ansogninger` + (action === 'approve' ? `\n\nNæste skridt: Opret venligst en ticket på vores Discord, så staff kan hjælpe dig videre.` : ''),

      color,
      timestamp: new Date().toISOString(),
      author: { name: 'Invert Staff' },
      footer: { text: 'Svar ikke på denne besked | Invert Roleplay' },
      fields,
    }
    await fetch(`https://discord.com/api/channels/${ch.id}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${BOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed] }),
    })
  } catch {}
}

async function sendIncidentAlertDM(incidentData, errorDetails = '') {
  const ALERT_USER_ID = '388992825368510474' // Trill
  if (!BOT_TOKEN) return
  
  try {
    // Create DM channel
    const r = await fetch('https://discord.com/api/users/@me/channels', {
      method: 'POST',
      headers: { Authorization: `Bot ${BOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: ALERT_USER_ID }),
    })
    if (!r.ok) return
    const ch = await r.json()

    const typeEmoji = incidentData.type === 'investigating' ? '🚨' : 
                      incidentData.type === 'identified' ? '⚠️' : 
                      incidentData.type === 'monitoring' ? '👀' : '✅'
    
    const color = incidentData.type === 'investigating' ? 15548997 : // Red
                  incidentData.type === 'identified' ? 16776960 : // Yellow
                  incidentData.type === 'monitoring' ? 3447003 : // Blue
                  5793266 // Green

    const fields = [
      { name: 'Status', value: incidentData.type.toUpperCase(), inline: true },
      { name: 'Aktiveret af', value: incidentData.activated_by || 'Ukendt', inline: true },
      { name: 'Tidspunkt', value: new Date(incidentData.updated_at).toLocaleString('da-DK'), inline: false },
    ]

    if (errorDetails) {
      fields.push({ name: 'Fejl Detaljer', value: errorDetails.slice(0, 1024), inline: false })
    }

    const embed = {
      title: `${typeEmoji} ${incidentData.title}`,
      description: incidentData.message,
      color,
      timestamp: new Date().toISOString(),
      author: { name: 'Invert System Monitor' },
      footer: { text: 'Automatisk incident notifikation' },
      fields,
    }

    await fetch(`https://discord.com/api/channels/${ch.id}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bot ${BOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        content: `<@${ALERT_USER_ID}> Hjemmesiden oplever problemer!`,
        embeds: [embed] 
      }),
    })
  } catch (err) {
    console.error('Failed to send incident DM:', err)
  }
}

// Rules management endpoints
import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const RULES_FILE = join(__dirname, 'data', 'rules.json')

function loadRules() {
  try {
    const data = readFileSync(RULES_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return { ruleSets: [] }
  }
}

function saveRules(data) {
  try {
    writeFileSync(RULES_FILE, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (err) {
    console.error('Failed to save rules:', err)
    return false
  }
}

app.get('/api/admin/rules', requireDeveloper, (req, res) => {
  const rules = loadRules()
  res.json(rules)
})

app.put('/api/admin/rules', requireDeveloper, express.json(), (req, res) => {
  const rules = req.body
  if (!rules || !Array.isArray(rules.ruleSets)) {
    res.status(400).json({ error: 'invalid_rules_format' })
    return
  }
  
  const success = saveRules(rules)
  if (!success) {
    res.status(500).json({ error: 'failed_to_save' })
    return
  }
  
  logAction(req.session?.user, 'rules.update', 'rules', 'all', { count: rules.ruleSets.length })
  res.json({ ok: true })
})

app.get('/api/rules', (req, res) => {
  const rules = loadRules()
  res.json(rules)
})

app.listen(PORT, () => {
  process.stdout.write(`API listening on http://localhost:${PORT}\n`)
})
