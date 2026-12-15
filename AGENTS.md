# kalynbeach-net agent guide

kalynbeach-net is Kalyn Beach's personal website, [kalynbeach.net](https://www.kalynbeach.net). Kalyn uses he/him. `README.md` is for people reading the repository. It covers the stack and the architecture. This file holds the rules and commands for working in it.

Issues live in GitHub Issues on `kalynbeach/kalynbeach-net`. Use the `gh` CLI for them.

## Copy

Kalyn writes all site copy. Page copy lives in `content/*.mdx`, and each file's `metadata` export holds its page's title and lede. When a change needs copy, move Kalyn's text as it is, or add text marked as a placeholder for him to replace.

## Installed Kevelle files

These paths are installed from the `@kkb` shadcn registry in `components.json`. Their source is the `kalynbeach/kkb` repository:

- `components/ui/`, `components/wave-player/`, and `components/waveform/`
- `lib/audio/`, `lib/screen/`, `lib/scope/`, and `lib/accessible-name.ts`
- `app/kevelle/`
- `scripts/kevelle-fonts.ts`

To change one of these files, change it in kkb. After the kkb change merges, reinstall it here:

1. Run `bunx shadcn add @kkb/kevelle/<name> --overwrite` for each changed registry item.
2. Run `bun run format`.
3. Review every path the reinstall changed.
4. Run `bun run kevelle:snapshot`, read the `scripts/kevelle.lock.json` diff, and commit it with the reinstall.

`scripts/kevelle.lock.json` records a SHA-256 hash for each installed file, including the font downloader, and for the three committed OFL font directories in `public/fonts/`: `departure-mono`, `geist-serif`, and `ioskeley-mono`. `scripts/tests/kevelle.test.ts` fails when an installed file differs from it. The test runs offline, alone with `bun run test run scripts/tests/kevelle.test.ts` or in `bun run verify`. Refresh the snapshot only with a reinstall, never to accept a local edit to an installed file. Keep the licensed font downloads and any credential out of the snapshot and its paths.

Comments in these files cite kkb paths such as `tools/aura.ts`. Those paths exist in kkb, so leave the comments as they are. The site's own tokens and styles go in `app/globals.css`.

## ui-sdk

Kevelle components are built on [ui-sdk](https://github.com/vercel-labs/ui). Before you write or change UI that uses it, read the skill in `.agents/skills/ui-sdk/` and the docs in `node_modules/@ui-sdk/react/docs/llms.txt`.

## Convex

`bunx convex dev`, `bunx convex deploy`, and `bunx convex run` change a live Convex deployment. So does `bun scripts/vercel.ts build`, which runs `convex deploy`. Run them only when Kalyn asks. The exception is the `verify-kalynbeach-net` skill, whose `scripts/verify` runs them against an anonymous local backend in the checkout and refuses when `.env.local` or `.env` already exists. To typecheck Convex code without a push, run `bun run typecheck --project convex/tsconfig.json`.

`migrations:seedPreview` adds sample tracks and looks. Run it only on preview and dev deployments, never on production.

## Deploys

Vercel builds every push. `vercel.json` sets its install command to `bun scripts/vercel.ts install` and its build command to `bun scripts/vercel.ts build`. Both override the Vercel project settings. `scripts/vercel.ts` reruns itself under the Bun release that `packageManager` pins and checks the version before each stage. The install stage runs `bun install --frozen-lockfile`. The build stage runs `convex deploy --cmd '"$PINNED_BUN" run build' --preview-run 'migrations:seedPreview'` with the pinned Bun, and the build inside it uses the same Bun. On a branch, it creates or reuses that branch's Convex preview deployment, builds the site, and pushes the functions. A new preview deployment then gets the `seedPreview` sample data. On `main`, it builds the site and pushes the production Convex functions, so a merge to `main` deploys production.

## Publishing

Production serves only published pages and drops every `<Draft>` block. Vercel previews and `bun run dev` show everything.

- To publish a page or a software project, set its `published` flag in `lib/site.ts` to `true`.
- To publish a section of a page, remove its `<Draft>` wrapper in the content file.

`next.config.ts` sets `SITE_PUBLISHED_ONLY` to `true` when `VERCEL_ENV` is `production`. To check production locally, run `VERCEL_ENV=production bun run build`.

## Fonts

`scripts/kevelle-fonts.ts` downloads the licensed ABC Areal and TX-02 files into `public/fonts/` before `dev` and `build`. Their licenses forbid committing them to a public repository, and `.gitignore` keeps them out of git. Keep the files, their license numbers, and any token out of commits, PRs, and issues.

## Runtime

- Use the exact Bun release that `packageManager` pins in `package.json`. `bun scripts/bun-version.ts` fails under any other release and prints the command that installs the pinned one.
- Use Node 22.12 or a later 22.x release. The tool binaries run under Node, and Vitest 5 needs 22.12 or later.
- Install with `bun install --frozen-lockfile`. `bunfig.toml` sets a three-day minimum release age, so an install skips package versions published in the last three days.

## Upgrades

The `Bun release` workflow, `.github/workflows/bun-release.yml`, runs daily and on manual dispatch. When a newer stable Bun exists, it opens or updates one issue titled `Update the Bun runtime`. Upgrade Bun in its own PR:

1. Run `bun run refresh:bun`. It sets `packageManager` to the new release and prints the command that installs it.
2. Switch to the new release with that command.
3. Run `bun install` and check the `bun.lock` diff.
4. Run `bun run verify`.

Dependabot opens one grouped weekly PR for dependencies and one for GitHub Actions. Leave every merge to a person. `.github/agent-merge-policy.json` keeps the pilot off and grants no agent merge authority.

## Checks

Run `bun run verify` before you commit. It must pass. The `CI` workflow, `.github/workflows/ci.yml`, installs with `bun install --frozen-lockfile` and runs the same command on every PR and every push to `main`. `verify` runs these steps in order, and you can run each one alone:

```sh
bun scripts/bun-version.ts  # checks the pinned Bun release
bun run format:check   # `bun run format` fixes it
bun run lint
bun run typecheck
bun run typecheck --project convex/tsconfig.json
bun run test run       # add a path, such as lib/tests/site.test.ts, to run one file
```

Run `bun run build` too when a change touches routes, config, or the build. It checks the Bun release and downloads the fonts first, as the Fonts section describes. `bun run dev` also needs the Convex and Clerk settings in Kalyn's `.env.local`. Never copy that file into another checkout. To see a change working in the browser, use the `verify-kalynbeach-net` skill in `.agents/skills/`. It runs the site against a seeded local Convex backend.

- To add, rename, or remove a public page or a software project, change `lib/site.ts`, `content/`, and `lib/tests/site.test.ts` together. The test fails when the site map, the route files, and the content files disagree. Each page and project also has a `published` flag in `lib/site.ts`.
- To add a software project page, add `content/software/<slug>.mdx`, add its slug and navigation label to `software` in `lib/site.ts`, add `<Project slug="<slug>" />` to `content/software.mdx` and the file's `?metadata` import to `projects` in `components/site/project.tsx`, and add the project to the navigation and Cmd+K expectations in `lib/tests/site.test.ts`.
- After you upgrade `oxlint`, `@oxlint/plugins`, `@convex-dev/eslint-plugin`, or a rule in `tools/oxlint/`, run `bun run test run tools/oxlint/tests`.

## Tests

- Put a test in a `tests/` folder beside the code it covers, at `<owner>/tests/<behavior>.test.ts` or `.test.tsx`. For example, `lib/tests/site.test.ts` covers `lib/site.ts`.
- Convex backend tests stay in `tests/convex/`, outside the `convex/` directory that Convex deploys. Tests for the Convex client code in `lib/convex/` go in `lib/convex/tests/`.
- Keep tests out of the installed Kevelle paths, vendored tools such as `tools/oxlint/vendor/`, generated paths, and `public/`.
- `bun run test run` runs the whole suite.

## Tooling notes

- Oxlint is the only linter and Oxfmt is the only formatter. The rules live in `.oxlintrc.json`.
- The Convex lint rules run without type information. They recognize literal `query` and `mutation` registrars, `ctx.db` calls, and inline query chains. Code that passes them can still break a rule, so read Convex code against the rules in `.oxlintrc.json`.
- Oxlint's `correctness` rules and the `anti-slop` rules report errors, so a `debugger` statement or a chained type assertion fails `bun run lint`. Five `jsx-a11y` rules stay warnings. Three of them fire on installed Kevelle files in `components/ui/`. The other hits are deliberate site code, such as the `autoFocus` on the looks editor's Delete confirm and the MDX link that gets its text from props.
- The `@shadcn/lint` rules report warnings, so `bun run lint` passes with them. `components/ui/**` is exempt from `no-restyle`, `no-arbitrary-values`, and `require-static-classes`.
- Keep `oxlint` and `@oxlint/plugins` pinned to the same version. Oxlint's JavaScript plugin API is alpha, so read the lint output after every upgrade.
- TypeScript is pinned to 7.0.2. The lint plugins' `@typescript-eslint` packages declare TypeScript peer ranges below 7. Lint and tests pass today, so recheck both when you upgrade these tools.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
