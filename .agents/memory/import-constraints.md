---
name: Import constraints
description: Scope and integration decisions for importing the user's existing product.
---

The original request was to import and run the existing GitHub project, not to rewrite its application architecture. The user subsequently explicitly requested visual updates and premium automotive backgrounds across the site.

**Why:** Preserving the original product avoids changing behavior while setting up its connections.

**How to apply:** Preserve the original Next.js architecture and functional behavior while carrying out requested visual changes. Obtain approval before replacing the original authentication or file storage.

When registering an imported Next.js site using a web scaffold, remove unused scaffold routing directories before building.

**Why:** Next.js can discover leftover `src/pages` even when its App Router lives at the root; removing only the page file can leave stale generated route validation until the build cache is cleared.

**How to apply:** Keep the imported routing structure, remove scaffold routes from the package, and clear generated `.next` output once when switching frameworks.
