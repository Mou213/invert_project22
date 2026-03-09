// Hent token fra server.cfg (set invert_api_token "din-kode-her")
const API_TOKEN = GetConvar('invert_api_token', 'change_me_in_server_cfg')

// Logs array (In-memory storage)
const serverLogs = []

function addLog(type, message, details = {}) {
  const log = {
    id: Date.now() + Math.random().toString(36).substr(2, 5),
    type,
    message,
    details,
    timestamp: new Date().toISOString()
  }
  serverLogs.unshift(log)
  // Fjernet auto-sletning (serverLogs.pop)
  // if (serverLogs.length > 100) serverLogs.pop()
}

// Export for other resources to use: exports['invert_api'].log('type', 'message', {})
exports('log', (type, message, details) => {
  addLog(type, message, details || {})
})

// Auto-log joins/leaves
on('playerConnecting', (name, setKickReason, deferrals) => {
  addLog('connection', `${name} connecting`, { name })
})

on('playerDropped', (reason) => {
  const src = source
  const name = GetPlayerName(src)
  addLog('disconnection', `${name} disconnected`, { name, reason })
})

// Hjælpefunktion til at hente identifiers
function getIdentifiers(src) {
  const num = GetNumPlayerIdentifiers(src)
  const ids = []
  for (let i = 0; i < num; i++) {
    ids.push(GetPlayerIdentifier(src, i))
  }
  return ids
}

// Wait for next tick to ensure environment is fully loaded
setImmediate(() => {
  const httpHandler = global.SetHttpHandler || global.setHttpHandler

  if (typeof httpHandler !== 'function') {
    console.error('[InvertAPI] ERROR: SetHttpHandler/setHttpHandler is not available.')
    console.error('[InvertAPI] Diagnostics:')
    console.error('- FXServer Version: ' + GetConvar('version', 'unknown'))
    console.error('- Resource Name: ' + GetCurrentResourceName())
    try {
      const globalKeys = Object.keys(global).filter(k => k.toLowerCase().includes('http'))
      console.error('- Global HTTP keys: ' + (globalKeys.length > 0 ? globalKeys.join(', ') : 'None'))
    } catch (e) {}
    console.error('Please update your FXServer artifacts to version 2430 or higher.')
  } else {
    console.log('[InvertAPI] Registering HTTP handler...')
    httpHandler(async (req, res) => {
  // Simpel sikkerhed
  if (req.headers['x-api-token'] !== API_TOKEN) {
    res.writeHead(401, { 'Content-Type': 'application/json' })
    res.send(JSON.stringify({ error: 'Unauthorized - Invalid Token' }))
    return
  }

  const method = req.method
  const path = req.path

  // Læs body
  let body = {}
  if (method === 'POST') {
    try {
      body = await new Promise((resolve, reject) => {
        let data = ''
        req.on('data', chunk => data += chunk)
        req.on('end', () => resolve(data ? JSON.parse(data) : {}))
        req.on('error', reject)
      })
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ error: 'Invalid JSON' }))
      return
    }
  }

  try {
    // === ROUTES ===

    // GET /players - Liste over spillere
    if (path === '/players' && method === 'GET') {
      const players = []
      const num = GetNumPlayerIndices()
      for (let i = 0; i < num; i++) {
        const src = GetPlayerFromIndex(i)
        players.push({
          id: src,
          name: GetPlayerName(src),
          ping: GetPlayerPing(src),
          identifiers: getIdentifiers(src)
        })
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ players }))
      return
    }

    // GET /logs - Hent server logs
    if (path === '/logs' && method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ logs: serverLogs }))
      return
    }

    // POST /logs/clear - Ryd logs
    if (path === '/logs/clear' && method === 'POST') {
      serverLogs.length = 0
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ ok: true }))
      return
    }

    // POST /kick - Smid spiller ud
    if (path === '/kick' && method === 'POST') {
      const { id, reason } = body
      if (!id) throw new Error('Missing ID')
      DropPlayer(id, reason || 'Kicked by admin')
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ ok: true }))
      return
    }

    // POST /message - Send besked (Support/Warn)
    if (path === '/message' && method === 'POST') {
      const { id, message } = body
      if (!id || !message) throw new Error('Missing fields')
      
      // Brug standard chat resource hvis tilgængelig
      emitNet('chat:addMessage', id, {
        color: [255, 0, 0],
        multiline: true,
        args: ['ADMIN', message]
      })
      
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ ok: true }))
      return
    }

    // POST /give - Giv ting (Kræver ESX/QB integration)
    if (path === '/give' && method === 'POST') {
      const { id, item, amount } = body
      // Her skal du tilpasse til din framework (ESX/QB)
      // Eksempel for ESX (Server side event):
      // emit('esx:giveInventoryItem', id, 'item_standard', item, amount)
      
      // For nu bruger vi kommandoen som fallback hvis den findes
      ExecuteCommand(`giveitem ${id} ${item} ${amount}`)
      
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.send(JSON.stringify({ ok: true, note: 'Command executed' }))
      return
    }
    
    // POST /ban - Ban (Kræver banning resource integration)
    if (path === '/ban' && method === 'POST') {
        const { id, reason, duration } = body // duration in minutes
        // Eksempel: execute sqlban eller easyadmin ban
        // ExecuteCommand(`sqlban ${id} ${duration} ${reason}`)
        
        // Simpel drop for nu (da vi ikke kender ban systemet)
        DropPlayer(id, `BANNED: ${reason}`)
        
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.send(JSON.stringify({ ok: true }))
        return
    }

    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.send(JSON.stringify({ error: 'Route not found' }))

  } catch (err) {
    console.error(`[InvertAPI] Error: ${err.message}`)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.send(JSON.stringify({ error: err.message }))
  }
  })
  }
})
