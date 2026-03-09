# Fresh Start - Deploy til Vercel Guide

## Trin 1: Slet gammelt GitHub repository (hvis du har et)
1. Gå til https://github.com
2. Find dit repository
3. Gå til Settings (nederst i menuen)
4. Scroll helt ned til "Danger Zone"
5. Klik "Delete this repository"
6. Bekræft ved at skrive repository navnet

## Trin 2: Forbered lokalt projekt
1. Åbn GitHub Desktop
2. Hvis projektet allerede er tilføjet:
   - Klik "Repository" → "Remove"
   - Vælg "Also move to Recycle Bin" HVIS du vil starte helt forfra
   - ELLER behold filerne hvis du vil genbruge dem

## Trin 3: Opret nyt GitHub repository
1. Åbn GitHub Desktop
2. Klik "File" → "New repository"
3. Udfyld:
   - **Name**: `invert-roleplay`
   - **Local path**: `C:\Users\Trill\Desktop\invert_project22`
   - **Git ignore**: None
   - **License**: None
   - FJERN flueben ved "Initialize with README"
4. Klik "Create repository"

## Trin 4: Første commit
1. Du skulle nu se alle dine filer i GitHub Desktop
2. I "Summary" feltet nederst: `Initial commit - Ready for Vercel`
3. Klik "Commit to main"
4. Klik "Publish repository" (øverst)
5. Fjern flueben ved "Keep this code private"
6. Klik "Publish repository"

## Trin 5: Deploy på Vercel
1. Gå til https://vercel.com
2. Klik "Sign up" eller "Log in"
3. Vælg "Continue with GitHub"
4. Godkend Vercel
5. Klik "Add New Project"
6. Find "invert-roleplay" repository
7. Klik "Import"

## Trin 6: Konfigurer Vercel
Vercel detecterer automatisk Vite. Tjek at disse er sat:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

Klik "Deploy" (VENT med environment variables)

## Trin 7: Tilføj Environment Variables
Mens den deployer, klik på "Environment Variables" tab:

Tilføj disse (fra din .env fil):

```
DISCORD_CLIENT_ID
Værdi: [din værdi fra .env]

DISCORD_CLIENT_SECRET
Værdi: [din værdi fra .env]

DISCORD_BOT_TOKEN
Værdi: [din værdi fra .env]

DISCORD_GUILD_ID
Værdi: [din værdi fra .env]

SESSION_SECRET
Værdi: [din værdi fra .env]

DISCORD_REDIRECT_URI
Værdi: https://invert-roleplay.vercel.app/api/auth/callback

FIVEM_SERVER_CODE
Værdi: g6p7lm

DISCORD_ROLE_WHITELIST
Værdi: 1477767011936375067

DISCORD_ROLE_DEVELOPER
Værdi: 1477767000368615486

DISCORD_ROLE_MANAGER
Værdi: 1477766993108271125

NODE_ENV
Værdi: production
```

Klik "Save" for hver variabel.

## Trin 8: Redeploy med Environment Variables
1. Gå til "Deployments" tab
2. Klik på den nyeste deployment
3. Klik de tre prikker (⋯)
4. Vælg "Redeploy"
5. Klik "Redeploy" igen for at bekræfte

## Trin 9: Opdater Discord Application
1. Gå til https://discord.com/developers/applications
2. Vælg din application
3. Gå til "OAuth2" → "Redirects"
4. Tilføj: `https://invert-roleplay.vercel.app/api/auth/callback`
   (Erstat "invert-roleplay" med dit faktiske Vercel projekt navn)
5. Klik "Save Changes"

## Trin 10: Test din hjemmeside! 🎉
Din hjemmeside er nu live på:
`https://invert-roleplay.vercel.app`

## Fremtidige opdateringer
Når du vil opdatere hjemmesiden:

### Metode 1: GitHub Desktop (Anbefalet)
1. Lav dine ændringer i koden
2. Åbn GitHub Desktop
3. Skriv en commit message
4. Klik "Commit to main"
5. Klik "Push origin"
6. Vercel deployer automatisk!

### Metode 2: Direkte på GitHub
1. Gå til dit repository på github.com
2. Find filen du vil ændre
3. Klik på blyant-ikonet (Edit)
4. Lav dine ændringer
5. Klik "Commit changes"
6. Vercel deployer automatisk!

## Troubleshooting

### Build fejler?
- Tjek build logs i Vercel dashboard
- Sørg for alle environment variables er sat
- Tjek at TypeScript ikke har fejl

### Discord login virker ikke?
- Tjek at DISCORD_REDIRECT_URI matcher din Vercel URL
- Tjek at Discord application har den rigtige redirect URI
- Tjek at alle Discord environment variables er sat

### API virker ikke?
- Tjek at alle environment variables er sat
- Tjek at SESSION_SECRET er sat
- Tjek Vercel function logs

## Custom Domain (Valgfrit)
Hvis du vil have et custom domain (f.eks. invertrp.dk):

1. Køb domænet hos Simply.com, GoDaddy, eller Namecheap
2. I Vercel dashboard, gå til "Settings" → "Domains"
3. Klik "Add"
4. Indtast dit domain
5. Følg instruktionerne for at opdatere DNS records
6. Vent 24-48 timer på DNS propagation

## Support
Hvis noget ikke virker:
- Tjek Vercel build logs
- Tjek browser console for fejl
- Tjek at alle environment variables er sat korrekt
