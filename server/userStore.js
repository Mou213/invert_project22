import fs from 'fs'
import path from 'path'

const dataDir = path.join(process.cwd(), 'server', 'data')
const dataFile = path.join(dataDir, 'users.json')

let store = {}

function ensureFile() {
  try {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })
    if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify({}), 'utf-8')
  } catch {}
}

function load() {
  ensureFile()
  try {
    const raw = fs.readFileSync(dataFile, 'utf-8')
    store = JSON.parse(raw || '{}') || {}
  } catch {
    store = {}
  }
}

function save() {
  try {
    fs.writeFileSync(dataFile, JSON.stringify(store, null, 2), 'utf-8')
  } catch {}
}

load()

export function getUserRecord(id) {
  return store[id] || null
}

export function setDiscordLinked(id, username, avatarUrl) {
  const prev = store[id] || {}
  store[id] = {
    ...prev,
    id,
    username: username || prev.username || null,
    avatarUrl: avatarUrl || prev.avatarUrl || null,
    discordLinked: true,
    updatedAt: new Date().toISOString(),
  }
  save()
}

export function setSteamLinked(id, steamId) {
  const prev = store[id] || {}
  store[id] = {
    ...prev,
    id,
    steamId: steamId || prev.steamId || null,
    steamLinked: !!steamId,
    updatedAt: new Date().toISOString(),
  }
  save()
}

export function getLinkStatus(id) {
  const rec = store[id]
  return {
    discordLinked: !!rec?.discordLinked,
    steamLinked: !!rec?.steamLinked,
    steamId: rec?.steamId || null,
  }
}
