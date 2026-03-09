# Sådan uploader du til GitHub (uden Git kommandoer)

## Trin 1: Opret GitHub Repository
1. Gå til https://github.com
2. Log ind (eller opret konto hvis du ikke har en)
3. Klik på "+" øverst til højre → "New repository"
4. Udfyld:
   - **Repository name**: `invert-roleplay` (eller hvad du vil)
   - **Description**: "Invert Roleplay FiveM Website"
   - **Public** (vælg denne)
   - **IKKE** tilføj README, .gitignore eller license
5. Klik "Create repository"

## Trin 2: Upload filer direkte
1. På den nye repository side, klik "uploading an existing file"
2. Træk HELE din projektmappe ind i browseren
   ELLER klik "choose your files" og vælg alle filer
3. **VIGTIGT**: Sørg for at uploade ALLE mapper og filer UNDTAGEN:
   - `node_modules` mappen (den er stor og skal ikke med)
   - `.env` filen (indeholder hemmeligheder)
4. Skriv commit message: "Initial commit"
5. Klik "Commit changes"

## Trin 3: Deploy på Vercel
1. Gå til https://vercel.com
2. Klik "Sign up" og vælg "Continue with GitHub"
3. Godkend Vercel til at få adgang til dine repositories
4. Klik "Add New Project"
5. Find dit "invert-roleplay" repository
6. Klik "Import"
7. Vercel detecterer automatisk at det er et Vite projekt
8. Klik "Deploy"

## Trin 4: Tilføj Environment Variables
1. Mens projektet deployer, gå til "Settings" → "Environment Variables"
2. Tilføj disse variabler (fra din .env fil):

```
DISCORD_CLIENT_ID = [din værdi]
DISCORD_CLIENT_SECRET = [din værdi]
DISCORD_REDIRECT_URI = https://dit-projekt.vercel.app/api/auth/callback
DISCORD_BOT_TOKEN = [din værdi]
DISCORD_GUILD_ID = [din værdi]
SESSION_SECRET = [din værdi]
FIVEM_SERVER_CODE = g6p7lm
DISCORD_ROLE_WHITELIST = 1477767011936375067
DISCORD_ROLE_DEVELOPER = 1477767000368615486
DISCORD_ROLE_MANAGER = 1477766993108271125
```

3. Klik "Save" for hver variabel

## Trin 5: Redeploy
1. Gå til "Deployments" tab
2. Klik på den nyeste deployment
3. Klik "Redeploy" (nu med environment variables)

## Trin 6: Opdater Discord
1. Gå til https://discord.com/developers/applications
2. Vælg din application
3. Gå til "OAuth2" → "Redirects"
4. Tilføj: `https://dit-projekt-navn.vercel.app/api/auth/callback`
5. Gem ændringer

## Færdig! 🎉
Din hjemmeside er nu live på: `https://dit-projekt-navn.vercel.app`

## Fremtidige opdateringer:
Når du vil opdatere hjemmesiden:
1. Gå til dit GitHub repository
2. Klik på den fil du vil ændre
3. Klik på blyant-ikonet (Edit)
4. Lav dine ændringer
5. Klik "Commit changes"
6. Vercel deployer automatisk den nye version!

## Alternativ: GitHub Desktop (nemmere)
1. Download GitHub Desktop: https://desktop.github.com
2. Log ind med din GitHub konto
3. Klik "Clone repository" og vælg dit projekt
4. Nu kan du redigere filer lokalt
5. GitHub Desktop viser ændringer
6. Skriv en besked og klik "Commit to main"
7. Klik "Push origin" for at uploade
8. Vercel deployer automatisk!
