# 0009: Host on GitHub Pages at the free address

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The project must cost nothing to build and run. The app is a set of static files, and the code will be in a public GitHub repository. GitHub Pages and branch rulesets are free for public repositories. ([Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets))

Browsers tie an installed PWA, its recovery copy and its link to the library file to the exact web address. Changing the address later means users must reinstall the app and open their library file again.

## Decision

Make the repository public and host on GitHub Pages, without a custom domain. The address will be `https://<owner>.github.io/time_line_app/`.

Because the app runs from a subfolder of an address shared with the account's other Pages sites:

- The build, manifest and service worker are all configured for `/time_line_app/`.
- Names of browser databases and caches start with `time_line_app`.
- The service worker only deletes caches that belong to this app.

## Alternatives

| Option | Why not |
| --- | --- |
| Custom domain | Has a yearly cost |
| Private repository | Pages and rulesets would need a paid plan |
| Cloudflare Pages, Netlify or Vercel | Another account to manage. The main benefit is preview sites, which aren't needed yet |
| A free GitHub organization with its own `<organization>.github.io` address | Also free, and avoids the subfolder and shared storage. Not chosen for simplicity, but can be reconsidered until the first public release |

## Consequences

- Code, checks and hosting are free and in one place.
- Anyone can read the code and its full history, so secrets must never be committed.
- Renaming the repository or changing its owner changes the app's address, so neither should happen after the first public release.
- Other Pages sites on the same account can access this app's browser storage. Only publish trusted code there.
- GitHub Pages doesn't allow custom HTTP headers, so the Content Security Policy is set in the page itself.
- There are no preview sites for pull requests.
