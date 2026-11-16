---
name: App Storage SDK compatibility
description: Replit sidecar authentication has a compatibility constraint when upgrading the Google Storage SDK.
---

Keep the Google Cloud Storage SDK on the compatible v7 line until a newer major is verified with Replit sidecar authentication.

**Why:** The skill's unchanged external-account client setup failed on v9 with “Unable to detect a Project Id in the current environment”. The same upload and download succeeded on v7. Do not invent a project ID or replace the managed credentials to work around an SDK upgrade.

**How to apply:** Before upgrading this SDK's major version, test real storage reads and writes using Replit's documented sidecar setup in the target environment.
