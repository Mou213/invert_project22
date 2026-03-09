import fetch from 'node-fetch'

const API_URL = (process.env.FIVEM_API_URL || 'http://193.181.23.128:30120/invert_api').replace(/\/$/, '')
const API_TOKEN = process.env.FIVEM_API_TOKEN || 'Invert-Secret-Token-2024'

async function apiRequest(endpoint, method = 'GET', body = null) {
  try {
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-api-token': API_TOKEN
      }
    }
    if (body) opts.body = JSON.stringify(body)
    
    const res = await fetch(`${API_URL}${endpoint}`, opts)
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(`FiveM API Error ${res.status}: ${txt}`)
    }
    return await res.json()
  } catch (err) {
    console.error(`[GameAdapter] Failed to contact FiveM server: ${err.message}`)
    if (err.code === 'ECONNREFUSED') {
      throw new Error("Kunne ikke forbinde til FiveM serveren. Er ressourcen 'invert_api' startet?")
    }
    throw err
  }
}

const SERVER_CODE = process.env.FIVEM_SERVER_CODE || 'g6p7lm'

export async function listPlayers() {
  try {
    const url = `https://servers-frontend.fivem.net/api/servers/single/${SERVER_CODE}`
    const r = await fetch(url, { 
      headers: { 
        'Accept': 'application/json'
      } 
    })
    
    if (!r.ok) return []
    
    const json = await r.json()
    const players = json?.Data?.players || json?.players || []
    
    if (!Array.isArray(players)) return []

    return players.map((p) => ({
      id: String(p.id),
      name: p.name,
      ping: p.ping,
      identifiers: p.identifiers || []
    }))
  } catch (err) {
    console.error("Error fetching FiveM players from CFX:", err.message)
    return []
  }
}

export async function callSupport(playerId, reason) {
  return await apiRequest('/message', 'POST', { id: playerId, message: `[SUPPORT] ${reason}` })
}

export async function kickPlayer(playerId, reason) {
  return await apiRequest('/kick', 'POST', { id: playerId, reason })
}

export async function banPlayer(playerId, reason, durationMinutes) {
  // Duration i minutter
  return await apiRequest('/ban', 'POST', { id: playerId, reason, duration: durationMinutes || 0 })
}

export async function giveItem(playerId, item, amount, reason) {
  return await apiRequest('/give', 'POST', { id: playerId, item, amount, reason })
}

export async function fetchLogs() {
  try {
    const data = await apiRequest('/logs')
    return data.logs || []
  } catch (err) {
    console.error("Fetch Logs Error:", err.message)
    return []
  }
}

export async function clearLogs() {
  return await apiRequest('/logs/clear', 'POST')
}
