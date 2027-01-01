# Page-load rig

Three scripts measure page loads in real headless Chrome: `probe.mjs` reports on one URL, `serve.mjs` serves a build locally, and `ab.mjs` compares two URLs. They need Node 22 or later, an installed Chrome (set `CHROME_BIN` if it is not found) and no npm packages.

In the commands, `<skill>` is the folder that holds this skill's SKILL.md, in a repo or in a personal install.

The rig runs headless with the GPU off. That is fine for load metrics. It is never evidence for frame rate or animation claims; use [Rendering](rendering.md) for those. It measures Chrome only.

## Measure one URL

Works on any site, including ones you do not control.

```bash
node <skill>/scripts/probe.mjs --url https://example.com/ --profile mobile
```

- `--profile mobile|desktop|none`: the first two follow Lighthouse's emulation presets. `none` has no throttling, which hides round trips, so never compare builds with it.
- `--runs N`: a distribution instead of one sample.
- `--waterfall`: every request with what started it.
- `--json out.json`: keep the data.
- `--settle ms`: how long to watch after the load event (default 9000).

Read these first:

1. **The LCP element.** It is what the LCP score grades, and often not what anyone assumed: an overlay, a background image, a heading that mounts late.
2. **The request waves.** A gap between waves usually means the browser had to parse one wave before it could ask for the next. Three waves before the LCP element are two stalls that smaller files will not remove.
3. **Unused JS.** A chunk that is 70% unused on this route is split badly or loaded too early.
4. **Failed requests.** Fix them before trusting any timing.

## Compare two builds

1. Find the protocol production uses: run the probe on the live URL and read its `Protocol` line. Do not use curl. `curl -w '%{http_version}'` reports what that curl build supports, and the one in Git Bash on Windows can answer `1.1` for an HTTP/2 or HTTP/3 site.
2. Build the baseline in its own worktree, outside the repo folder, and the candidate in place. Never use `git stash`: all worktrees and sessions share one stash.

   ```bash
   git worktree add --detach ../perf-base HEAD
   npm --prefix ../perf-base ci
   npm --prefix ../perf-base run build
   npm run build
   ```

   If the change is already committed, use the commit before it instead of `HEAD`. Copy over any untracked env file the build needs. Uncommitted work that is not part of the change must be in both builds.
3. Serve both the way production does, each as its own background process. Add `--http2` if step 1 showed h2 or h3; it needs `openssl` on PATH, which Git Bash has.

   ```bash
   node <skill>/scripts/serve.mjs --dir ../perf-base/dist --port 5301 --http2
   node <skill>/scripts/serve.mjs --dir dist --port 5302 --http2
   ```

4. Compare. Ten runs per arm take several minutes, so run it in the background. Without `--http2`, use `http://` in both URLs. Add `--json out.json` to keep the raw per-run data as experiment evidence.

   ```bash
   node <skill>/scripts/ab.mjs --a https://127.0.0.1:5301/ --b https://127.0.0.1:5302/ --runs 10 --labels before,after --json ab.json
   ```

5. Stop both servers. Delete the baseline with `git worktree remove ../perf-base`.

`serve.mjs` sends brotli, so wire sizes resemble production, and `no-store`, so no arm gets a cached file. Unknown paths return `index.html` for client-side routes, which also hides missing files; add `--no-spa` to get real 404s.

## Read the result

- Use at least 10 runs per arm. LCP often has two modes, so a mean describes neither and a median of 5 can land in either by luck. `ab.mjs` alternates the arms and prints p25, median and p75. When it says `noise`, there is no result yet.
- Bytes, request counts and the chunk graph barely vary between runs of a static build: state them plainly. Timings are samples: always give the median with its spread, the run count and the protocol.
- If the change does not pay for itself, say so. That is a useful result.

## Traps

- **Wrong protocol.** HTTP/1.1 allows about 6 connections per origin; HTTP/2 and HTTP/3 do not have that cap. A preload or chunk-splitting change can win on a local HTTP/1.1 server and lose in production.
- **No HTTP/2 priorities.** Node's `http2` ignores stream priority, and most CDNs honor it. Confirm anything that depends on priority (`fetchpriority`, preload order) on the deployed site. Two identical arms here do not show that priority does nothing.
- **Different LCP elements.** The arms are then not measuring the same thing. `ab.mjs` warns; do not ignore it.
- **The payload moved instead of shrinking.** Bundler `manualChunks` can shift a module to another wave with the same total. Check the built output, not the config diff.
- **Shared lazy dependencies.** A module reachable from two or more lazy chunks can be hoisted into a chunk every route loads. No chunking rule fixes that. Fix it at the source: reach the heavy module only through `import()`.
- **Better metric, worse experience.** Preloading everything can improve LCP and delay first paint. Report both and let the user decide.
- **Old build output.** Rebuild before measuring and check that the asset hashes are the ones you just built.
- **Leftover browsers.** They take CPU and give a wrong number that looks plausible: one 4.2 s LCP read as 11.7 s. Both `probe.mjs` and `ab.mjs` first close browsers an interrupted probe left behind, found by a marker in the profile folder and a dead parent process. If a warning about other Chrome processes remains, ask the user to close Chrome or report the numbers with that caveat. Never kill Chrome by name (`taskkill /IM`, `pkill`).

## Verify after deploy

The deployed build is the one that counts. Capture production before the release and again after it, with the same flags:

```bash
node <skill>/scripts/probe.mjs --url https://example.com/ --runs 10 --json after.json
```

Byte and request changes show that the change shipped. Timing changes show that it mattered. Without both, the improvement is unverified.
