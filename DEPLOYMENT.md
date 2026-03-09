# Deployment Guide til Vercel

## Trin 1: Forbered Git Repository
```bash
git init
git add .
git commit -m "Initial commit"
```

## Trin 2: Push til GitHub
1. Opret et nyt repository på GitHub
2. Kør:
```bash
git remote add origin https://github.com/DIT-BRUGERNAVN/DIT-REPO.git
git branch -M main
git push -u origin main
```

## Trin 3: Deploy på Vercel
1. Gå til https://vercel.com
2. Log ind med GitHub
3. Klik "Add New Project"
4. Vælg dit repository
5. Konfigurer:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

## Trin 4: Tilføj Environment Variables
I Vercel dashboard under "Settings" → "Environment Variables":

```
DISCORD_CLIENT_ID=din_discord_client_id
DISCORD_CLIENT_SECRET=din_discord_client_secret
DISCORD_REDIRECT_URI=https://dit-projekt.vercel.app/api/auth/callback
DISCORD_BOT_TOKEN=din_bot_token
DISCORD_GUILD_ID=din_guild_id
SESSION_SECRET=generer_en_random_string
FIVEM_SERVER_CODE=g6p7lm
DISCORD_ROLE_WHITELIST=1477767011936375067
DISCORD_ROLE_DEVELOPER=1477767000368615486
DISCORD_ROLE_MANAGER=1477766993108271125
```

## Trin 5: Opdater Discord Redirect URI
Gå til Discord Developer Portal og opdater redirect URI til:
```
https://dit-projekt.vercel.app/api/auth/callback
```

## Trin 6: Deploy!
Vercel deployer automatisk når du pusher til GitHub.

## Vigtige Noter:
- Første deployment tager 2-5 minutter
- Hver gang du pusher til main branch, deployer Vercel automatisk
- Du får en gratis `.vercel.app` domain
- Du kan tilføje custom domain senere

## Troubleshooting:
- Hvis build fejler, tjek build logs i Vercel dashboard
- Sørg for alle environment variables er sat
- Tjek at `.env` IKKE er committed til Git
