// Automatisk fejlovervågning system
type ErrorReport = {
  type: 'javascript' | 'promise' | 'api' | 'resource'
  message: string
  stack?: string
  timestamp: number
  url?: string
  status?: number
}

class ErrorMonitor {
  private errors: ErrorReport[] = []
  private isActive = false
  private checkInterval: number | null = null
  private API_BASE: string
  private lastActivation = 0

  constructor() {
    this.API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
    this.init()
  }

  private init() {
    // Lyt efter JavaScript fejl
    window.addEventListener('error', (event) => {
      // Ignorer resource loading fejl (billeder, scripts osv.)
      if (event.target !== window) return
      
      this.reportError({
        type: 'javascript',
        message: event.message,
        stack: event.error?.stack,
        timestamp: Date.now(),
        url: event.filename
      })
    })

    // Lyt efter uhandlerede promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.reportError({
        type: 'promise',
        message: event.reason?.message || String(event.reason),
        stack: event.reason?.stack,
        timestamp: Date.now()
      })
    })

    // Overvåg fetch requests for API fejl
    this.interceptFetch()

    // Check for fejl hvert 10. sekund
    this.checkInterval = window.setInterval(() => {
      this.checkAndActivateIncident()
    }, 10000)
  }

  private interceptFetch() {
    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args)
        
        // Rapporter kun kritiske API fejl (500+)
        // Ignorer incident endpoint for at undgå loops
        const url = String(args[0])
        if (response.status >= 500 && !url.includes('/api/system/incident')) {
          this.reportError({
            type: 'api',
            message: `API fejl: ${response.statusText}`,
            timestamp: Date.now(),
            url: url,
            status: response.status
          })
        }
        
        return response
      } catch (error: any) {
        const url = String(args[0])
        // Ignorer incident endpoint
        if (!url.includes('/api/system/incident')) {
          this.reportError({
            type: 'api',
            message: `Netværksfejl: ${error.message}`,
            timestamp: Date.now(),
            url: url
          })
        }
        throw error
      }
    }
  }

  private reportError(error: ErrorReport) {
    console.error('[ErrorMonitor] Fejl opdaget:', error)
    this.errors.push(error)
    
    // Behold kun de sidste 50 fejl
    if (this.errors.length > 50) {
      this.errors = this.errors.slice(-50)
    }
  }

  private async checkAndActivateIncident() {
    // Tjek om der er nye fejl inden for de sidste 30 sekunder
    const recentErrors = this.errors.filter(
      e => Date.now() - e.timestamp < 30000
    )

    // Aktiver kun hvis der er mindst 2 fejl og ikke aktiveret for nylig (undgå spam)
    const timeSinceLastActivation = Date.now() - this.lastActivation
    if (recentErrors.length >= 2 && !this.isActive && timeSinceLastActivation > 60000) {
      await this.activateIncident(recentErrors)
    }
    
    // Reset isActive flag hvis incident er blevet deaktiveret manuelt
    if (this.isActive && timeSinceLastActivation > 10000) {
      try {
        const response = await fetch(`${this.API_BASE}/api/system/incident`)
        const data = await response.json()
        if (data?.status && !data.status.active) {
          this.isActive = false
          console.log('[ErrorMonitor] Incident deaktiveret manuelt - genoptager overvågning')
        }
      } catch {}
    }
  }

  private async activateIncident(errors: ErrorReport[]) {
    this.isActive = true
    this.lastActivation = Date.now()

    const errorSummary = this.generateErrorSummary(errors)
    const errorDetails = this.generateErrorDetails(errors)
    
    try {
      await fetch(`${this.API_BASE}/api/system/incident`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          active: true,
          title: 'Systemfejl Opdaget',
          message: errorSummary,
          type: 'investigating',
          pages: { '/': true },
          errorDetails: errorDetails
        })
      })
      
      console.log('[ErrorMonitor] Incident aktiveret automatisk:', errorSummary)
    } catch (err) {
      console.error('[ErrorMonitor] Kunne ikke aktivere incident:', err)
      this.isActive = false // Reset hvis det fejler
    }
  }

  private generateErrorSummary(errors: ErrorReport[]): string {
    const errorTypes = errors.reduce((acc, e) => {
      acc[e.type] = (acc[e.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const parts: string[] = []
    
    if (errorTypes.javascript) {
      parts.push(`${errorTypes.javascript} JavaScript fejl`)
    }
    if (errorTypes.promise) {
      parts.push(`${errorTypes.promise} uhandlerede promises`)
    }
    if (errorTypes.api) {
      parts.push(`${errorTypes.api} API fejl`)
    }

    const summary = parts.join(', ')
    const latestError = errors[errors.length - 1]
    
    return `Systemet har registreret ${summary}. Seneste: ${latestError.message.substring(0, 100)}`
  }

  private generateErrorDetails(errors: ErrorReport[]): string {
    const latest = errors.slice(-3) // Sidste 3 fejl
    return latest.map(e => {
      let detail = `[${e.type.toUpperCase()}] ${e.message}`
      if (e.url) detail += ` (${e.url})`
      if (e.status) detail += ` - Status: ${e.status}`
      return detail
    }).join('\n')
  }

  public getErrors() {
    return this.errors
  }

  public clearErrors() {
    this.errors = []
  }

  public destroy() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval)
    }
  }
}

// Singleton instance
export const errorMonitor = new ErrorMonitor()
