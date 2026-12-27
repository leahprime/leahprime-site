# leahpri.me

Leah's site: Quartz v5, branch `v5`. Pushing `v5` publishes it through Cloudflare. This repo is public, so nothing private goes in it, drafts included.

## Rules

- Commit and push only when Leah says so. Show her the change first.
- Ask before changing `quartz.config.yaml`, `wrangler.jsonc` or `.node-version`.
- Posts are edited in Obsidian and copied here by `scripts/publish.mjs`. Never edit a post in `content/`.
- `gh` should always mean `leahprime/leahprime-site`. The `upstream` remote is Quartz itself: never open pull requests or issues there.

## Commands

| To                         | Run                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| Publish or update a post   | `node scripts/publish.mjs "Title"` (`--revised`, `--dry-run`, `--all`)                     |
| See a page, dark and light | `node scripts/shot.mjs page-name --crop "css"` (`--mobile`, `--live`), then read the image |
| Check the rules            | `node scripts/check-posts.mjs`                                                             |
| Confirm a push went live   | `node scripts/deployed.mjs`                                                                |

Use `shot.mjs` instead of starting a server and driving a browser. Crop to the part that changed. The push itself runs the checks and a test build, so don't run a separate build first.

## Where things are

- Design: `quartz/styles/custom.scss`, with the color rules in `planning/site-guide.md` under Colors.
- Leah's own components: `SiteHeader`, `PostBreadcrumbs`, `PostMeta`, `SourceBox`, `DarkByDefault` and `SentenceCase` in `quartz/components/`, connected in `quartz.ts`.
- The only change inside Quartz's own code is `postsOnly` in `quartz/plugins/builtins/contentIndex.ts`. Check it after updating Quartz.

## Read only what the task needs

- Publishing a post: the output of `publish.mjs` is enough. It lists any problems.
- Design: the Colors section of the site guide, and a search of `custom.scss` for the part in question.
- New pages or changed rules: the matching section of `planning/site-guide.md`. Update that section in the same commit.
