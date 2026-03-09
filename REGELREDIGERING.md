# Regelredigering System

## Oversigt
Managers kan nu redigere serverens regler direkte fra admin panelet. Ændringer vises med det samme på regler-siden.

## Adgang
- Kun brugere med Manager rolle kan redigere regler
- Tilgå admin panelet via: `/admin/rules` (vises kun i staff panelet for managers)

## Funktioner

### Admin Panel
- **Vis/Skjul regelsæt**: Klik på regelsæt-headeren for at udvide/kollapse
- **Rediger regel**: Skriv direkte i tekstfeltet for hver regel
- **Tilføj regel**: Klik på "Tilføj Regel" knappen i hver sektion
- **Slet regel**: Klik på skraldespands-ikonet ved hver regel
- **Gem ændringer**: Klik på "Gem Ændringer" knappen øverst

### Regler-siden
- Henter automatisk regler fra serveren
- Viser loading state mens regler indlæses
- Søgefunktion virker stadig som normalt

## Teknisk Implementation

### Backend (server/index.js)
- `GET /api/rules` - Offentlig endpoint til at hente regler
- `GET /api/admin/rules` - Manager endpoint til at hente regler til redigering
- `PUT /api/admin/rules` - Manager endpoint til at gemme ændringer

### Data Storage
- Regler gemmes i: `server/data/rules.json`
- Format: JSON med ruleSets array
- Hver regel har: id, text, og tilhører en section i et ruleSet

### Frontend
- `/admin/rules` - Admin redigeringsside (integreret i staff panelet)
- `/regler` - Offentlig regler-side (opdateret til at hente fra API)

## Regel Struktur
```json
{
  "ruleSets": [
    {
      "id": "unique-id",
      "title": "Titel",
      "subtitle": "Undertitel",
      "icon": "IconName",
      "intro": ["Intro tekst..."],
      "callouts": [
        { "title": "Titel", "text": "Tekst" }
      ],
      "sections": [
        {
          "title": "Sektion Titel",
          "lead": "Lead tekst",
          "items": [
            { "id": "ID.01", "text": "Regel tekst" }
          ]
        }
      ]
    }
  ]
}
```

## Ikoner
Tilgængelige ikoner: Zap, Scale, FileText, Users, Gavel, Car, Briefcase, Shield

## Sikkerhed
- Kun managers kan tilgå admin endpoints
- Alle ændringer logges i audit logs
- Session-baseret autentifikation påkrævet
