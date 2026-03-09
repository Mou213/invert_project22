# Automatisk Fejlovervågning System

## Hvordan det virker

Systemet overvåger automatisk din hjemmeside for fejl og aktiverer "Status & Incidents" når der opstår problemer.

### Hvad overvåges?

1. **JavaScript fejl** - Når der opstår fejl i koden
2. **Uhandlerede Promises** - Når async operationer fejler
3. **API fejl** - Når serveren returnerer 500+ fejlkoder
4. **Netværksfejl** - Når API requests fejler helt

### Hvornår aktiveres incident?

Systemet aktiverer automatisk en incident når:
- Der er **mindst 2 fejl** inden for de sidste 30 sekunder
- Der ikke er blevet aktiveret en incident inden for det sidste minut (undgår spam)

### Discord Notifikationer

Når en incident aktiveres (automatisk eller manuelt), får du en Discord DM med:
- 🚨 Incident titel og type
- Fejl beskrivelse
- Hvem der aktiverede det
- Tidspunkt
- Fejl detaljer (hvis automatisk)

**Modtager:** Trill (388992825368510474)

### Hvordan slår jeg det fra?

1. Gå til **Admin Panel** → **Status & Incidents** (`/admin/status`)
2. Klik på den grønne knap **"Deaktiver Incident"**
3. Systemet vil automatisk genoptage overvågning efter deaktivering

### Tekniske detaljer

- Fejl tjekkes hvert 10. sekund
- Kun kritiske fejl (500+) fra API'et rapporteres
- Resource loading fejl (billeder, scripts) ignoreres
- Incident endpoint ignoreres for at undgå loops
- Discord DM sendes kun når incident aktiveres (ikke ved deaktivering)

### Logs

Alle automatiske aktivering logges i konsollen:
```
[ErrorMonitor] Fejl opdaget: ...
[ErrorMonitor] Incident aktiveret automatisk: ...
[ErrorMonitor] Incident deaktiveret manuelt - genoptager overvågning
```

### Filer

- `src/utils/errorMonitor.ts` - Hovedlogik for fejlovervågning
- `src/main.tsx` - Initialiserer error monitor
- `server/index.js` - API endpoint for incident håndtering + Discord DM
- `src/pages/staff/StaffStatusPage.tsx` - Admin interface
- `src/components/SystemIncident.tsx` - Bruger-facing incident display

## Test systemet

For at teste om det virker, kan du:

1. Åbn konsollen i browseren
2. Kør: `throw new Error("Test fejl")`
3. Kør det igen for at få 2 fejl
4. Vent 10 sekunder
5. Siden skulle nu vise incident overlay
6. Du skulle modtage en Discord DM med fejl detaljer

Eller simuler en API fejl ved at lave en request til et endpoint der ikke findes.
