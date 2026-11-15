---
name: Import constraints
description: Scope and integration decisions for importing the user's existing product.
---

The user requested importing and running the existing GitHub project, not a redesign or rewrite.

**Why:** Preserving the original product avoids changing behavior while setting up its connections.

**How to apply:** Make compatibility and configuration changes only. Obtain approval before replacing the original authentication or file storage.

When registering an imported Next.js site using a web scaffold, remove unused scaffold routing directories before building.

**Why:** Next.js can discover leftover `src/pages` even when its App Router lives at the root; removing only the page file can leave stale generated route validation until the build cache is cleared.

**How to apply:** Keep the imported routing structure, remove scaffold routes from the package, and clear generated `.next` output once when switching frameworks.
