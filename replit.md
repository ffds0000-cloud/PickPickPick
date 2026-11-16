# ТАЙГА — ppickupp

Imported from https://github.com/ffds0000-cloud/ppickupp.
Existing pickup-equipment catalog with cart, account, lead forms and a Three.js configurator.

## Run & Operate

- Main application: `artifacts/ppickupp`, package `@workspace/ppickupp`.
- Managed workflow: `artifacts/ppickupp: web`.
- Install: `pnpm install` at the workspace root.
- Build: `pnpm --filter @workspace/ppickupp run build`.
- Typecheck: `pnpm --filter @workspace/ppickupp run typecheck`.
- Next.js binds `0.0.0.0` using the workflow's `PORT`.
- The root preview serves the imported Next.js app, not a Vite rewrite.
- Next.js also owns `/api/auth`, `/api/account`, `/api/leads`, `/api/orders`, `/api/wishlist`.
- Template API server retains `/api/healthz`; its more general `/api` prefix must not intercept Next.js API routes.

## Configuration

- `SESSION_SECRET` is required for signing existing account sessions.
- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` enable lead notifications.
- Without Telegram configuration leads are saved and explicitly marked undelivered.
- Never print or commit secret values.

## Storage and scope

- Keep the imported Next.js architecture, interface, existing authentication and file storage.
- Do not migrate data storage or authentication providers without user approval.
- `.data/db.json` stores users, leads, orders and wishlist entries; it is excluded from Git and publishing.
- Local-file storage is not production-durable; agree on persistence before publishing.
- Catalog records in the imported repository are example data, not a live external catalog.
- The Poer model is stored in public App Storage and served by Next.js at `/configurator/model`; `PUBLIC_OBJECT_SEARCH_PATHS` must be available in both development and production. Runtime delivery does not use `attached_assets` or the original ZIP. Preserve the Nieve5677 / CC BY 4.0 attribution on the configurator page.

## Gotchas

- Do not reintroduce the Vite scaffold's `src/pages`: Next.js discovers it as Pages Router content.
- Stop the Next.js workflow before a production build: dev and build share `.next` and can corrupt route discovery when run concurrently. Restart the workflow after the build.
- Original browser QA scripts assume Windows Chrome paths and require adaptation for Linux.
- Source README in `artifacts/ppickupp/README.md` documents original functionality.
