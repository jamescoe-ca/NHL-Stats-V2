# NHL Stats

Next.js app for browsing NHL teams and opening player stat comparisons powered by the public NHL API.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to view the app.

## Current features

- Homepage team browser grouped by conference and division
- Team roster pages at `/teams/[teamAbbrev]`
- Player stat comparison modal with season, career regular-season, and playoff columns
- Dynamic player detail pages at `/players/[playerId]`

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Create a free account at `vercel.com`.
3. In Vercel, choose `Add New -> Project` and import the GitHub repo.
4. Keep the detected framework preset as `Next.js`.
5. Leave the default build command as `next build`.
6. Deploy.

This app does not currently require any environment variables.

## Notes

- The app fetches live data from the public NHL API at request/build time.
- `next.config.ts` is already configured to allow NHL remote images from `assets.nhle.com`.
- A local production build has been verified with `npm run build`.
