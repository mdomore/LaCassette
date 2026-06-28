# La Cassette — mode local

Version solo sans login, avec SQLite et stockage fichier local.

## Prérequis

- Node.js 18+
- `yt-dlp` recommandé : `brew install yt-dlp`

## Lancer l'app

```bash
cd web
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Structure des données

Tout est stocké dans `data/` à la racine du projet :

```
data/
├── lacassette.db    # métadonnées SQLite
├── music/           # fichiers MP3
└── covers/          # pochettes et images artistes
```

## Routes

- `/` — accueil
- `/library` — bibliothèque et lecteur
- `/import` — import YouTube / YouTube Music

## APIs métadonnées (optionnel)

Copie `env.example` vers `.env.local` pour enrichir davantage :

- **Spotify** — nécessite un abonnement Premium sur le compte propriétaire de l'app ([dashboard Spotify](https://developer.spotify.com/dashboard))
- **Last.fm** — clé API valide sur [last.fm/api](https://www.last.fm/api/account/create)
- **MusicBrainz** — utilisé automatiquement en secours (aucune clé)

Sans ces APIs, les métadonnées viennent de **yt-dlp** (artiste, album, titre, pochette YouTube) — suffisant pour YouTube Music.

## Notes

- Usage local uniquement (pas de déploiement Vercel)
- Pas d'authentification — une seule bibliothèque par machine
- FFmpeg est fourni via `ffmpeg-static` si besoin
