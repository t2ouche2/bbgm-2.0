# Deploying Basketball GM to Cloudflare Pages

This is the modified Basketball GM source project. Cloudflare Pages must build the source; uploading this source ZIP directly in the static asset uploader will not run the build.

## Recommended: Git-connected Cloudflare Pages

1. Extract this ZIP and push the repository contents (the folder containing `package.json`) to a GitHub repository.
2. In Cloudflare Dashboard, open **Workers & Pages → Create → Pages → Connect to Git** and select the repository.
3. Configure:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `build`
   - Root directory: `/`
   - Node.js version: **22**
4. Deploy. New commits to the connected branch will trigger deployments.

## Deploy from a local computer

Install dependencies using the package manager and lockfile included in the repository, then build and deploy the generated static site:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm run build
npx wrangler pages deploy build --project-name bbgm-custom
```

The folder to deploy is `build/`, not the source folder or source ZIP. The Wrangler command is required for command-line Direct Upload; the dashboard's static uploader does not build source projects.

## Cloudflare's 25 MiB per-file limit

The Basketball GM real-player stats JSON is split into four hashed files during the build and loaded together by the game. The build also checks every generated file and fails with the filename and size if any asset exceeds 25 MiB. This prevents the previous `real-player-stats.basketball.json` upload error.

## Implemented modifications

- Team Strategy tab on the editable Basketball GM roster page.
- Team sliders for 3-point rate, defensive aggressiveness, ball movement, coaching quality, discipline, and player development. Values are saved to the league's team records.
- Team philosophy is used by the basketball simulation: 3-point shot selection, defensive strength, assist likelihood, turnover likelihood, and player progression.
- Independent 0–100 player 3-point attempt tendency, separate from `tp` shooting accuracy. It is editable in God Mode's Customize Player page and shown in Compare Players and the Trade Player list.
- Premade real-player and Legends leagues assign player tendency values and initialize each team's 3-point philosophy from its roster average.

The source changes have not been build-verified in this environment because package dependencies could not be downloaded. Run the build command above before deployment; the build includes a hard asset-size check.
