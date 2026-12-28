# Deliberate release ceremony

Block Almanac was approved on 2026-12-28, and 1.0.1 was published to the [plugin directory](https://wordpress.org/plugins/block-almanac/) by hand. The automated WordPress.org deployment has not been used yet. Nothing publishes on a push, pull request, or tag. No workflow creates tags or changes versions. `CI` checks pull requests, pushes to `main`, and manual runs without deployment secrets; its ZIP is a test artifact, not a directory release.

## One-time setup before the first automated deployment

1. Confirm the case-sensitive SVN username on the [SVN password page](https://profiles.wordpress.org/me/profile/edit/group/3/?screen=svn-password). It can differ from the name in the profile URL.
2. Review and merge the TypeScript and automation changes to `main` explicitly. Protect `main` and release tags against unauthorized changes. All dispatches must use the default `main` workflow; release tags must point to an exact commit in `main` history.
3. **Before enabling deployment**, manually create/configure the GitHub environment **`wordpress-org`** with required-reviewer approval and deployment branch restrictions allowing only `main`. Check that these controls are actually enforced for this repository and plan. A reference to a nonexistent environment creates it **without protection**; the YAML alone is not an approval boundary. If enforced required-reviewer controls are unavailable, leave deployment disabled. A second reviewer and preventing self-review are optional when staffing permits; requiring that for a sole maintainer would prevent approval.
4. Add environment secrets `SVN_USERNAME` (exact case-sensitive username, not email) and `SVN_PASSWORD` (a separately generated [WordPress.org SVN password](https://profiles.wordpress.org/me/profile/edit/group/3/?screen=svn-password), **not** the account login password). These are exposed only to the pinned 10up deployment step, never to candidate builds.
5. Only after checking those protections, set repository Actions variable **`WORDPRESS_ORG_DEPLOY_ENABLED`** to the literal string **`true`**. Without it, `publish=true` fails clearly before building and cannot reach the environment. Do not set the variable just to try a candidate. No setup is performed automatically by this change.

## Each approved release

1. In a future reviewed commit, set the same numeric `X.Y.Z` version in the PHP plugin header, `package.json`, and `readme.txt` Stable tag; update the changelog in `readme.txt` and `CHANGELOG.md`. `block.json` has no version field. Merge that approved commit to `main`. Do not republish an already published version.
2. Deliberately create and push an existing release tag named **`X.Y.Z`**, without `v`, on that approved main-history commit. The workflow cannot bump or create it. The initial submitted `0.3.5` review archive remains a separate artifact, not replaced by this workflow.
3. For a no-publication rehearsal, dispatch **Deliberate release** from **`main`**, input that tag, leave **`publish=false`**. It installs locked dependencies, runs release safety tests, full lint/typecheck, the existing build/tests and syntax checks, and the canonical `wp-scripts plugin-zip` packager. It never contacts SVN. Download the resulting ZIP, `SHA256SUMS`, and `metadata.json`. This rehearses packaging only; it is not an SVN dry run or install/compatibility proof.
4. When authorized to publish, dispatch a **new** run from `main` with the same tag and **`publish=true`**. This run builds its own immutable candidate artifact, records commit/version/SHA256 in its summary, then waits at the protected environment. **Download and test this run's exact ZIP**, not the earlier rehearsal or CI artifact. In the downloaded artifact directory, run `shasum -a 256 -c SHA256SUMS` (or `sha256sum -c SHA256SUMS` on Linux), install the ZIP in an appropriate test site, and perform the relevant manual checks. Approve the waiting environment job only after accepting that candidate. Reject/cancel it if unsatisfied; never edit the artifact. Artifacts expire after 30 days; create and retest a new run if needed.
5. After approval, deployment downloads that same run/attempt artifact, validates its checksum, metadata and safe contents, and stages its files without rebuilding. It rechecks the tag/commit/main relationship, rejects an existing SVN tag or GitHub release, and calls [10up WordPress Plugin Deploy](https://github.com/10up/action-wordpress-plugin-deploy) pinned to **2.3.0**. Explicit `BUILD_DIR` bypasses 10up's packaging/ignore logic; **`package.json` `files` remains the only packaging definition**, with no second `.distignore`. The separately tracked `.wordpress-org` artwork comes from the same exact tagged revision. This deliberately publishes trunk, version tag and artwork together; there is no readme/artwork-only workflow. `generate-zip=false` preserves the original tested installer.
6. The workflow exports the published SVN tag and compares every file name and SHA256 with the staged ZIP before creating the GitHub release. A successful action exit alone is not sufficient (10up can skip an existing version). The GitHub release receives the original ZIP and checksum; those assets are downloaded and byte-compared after creation. Inspect the run and release. WordPress.org processing/indexing, the public download, and plugin update availability are separate follow-up readbacks, not guaranteed by an SVN commit.

## GitHub release only (no WordPress.org deployment)

Use this when you want a tested GitHub release ZIP without the automated WordPress.org deployment. It was used for 1.0.1, before directory approval. It needs no SVN account, secrets or `WORDPRESS_ORG_DEPLOY_ENABLED`, and it never contacts WordPress.org.

1. Merge the version bump to `main` and push the existing `X.Y.Z` tag, as in **Each approved release** steps 1-2.
2. Dispatch **Deliberate release** from **`main`** with that tag, **`github_release=true`** and **`publish=false`** (the two options cannot both be true). The build job produces the same tested candidate as a rehearsal.
3. The **`github-release`** job then creates the GitHub release from that run's exact ZIP and `SHA256SUMS` (no rebuild), re-audits it, refuses an existing release, and downloads the assets again to compare bytes.
4. Download `block-almanac-X.Y.Z.zip` from the release and compare `shasum -a 256` with `SHA256SUMS`. To publish that version, commit its contents to SVN by hand: the plugin files in `trunk/` and `tags/X.Y.Z/`.

The first reference to the **`github-release`** environment creates it **without protection**, as with `wordpress-org`. Without required reviewers, the deliberate manual dispatch is the only gate. Add a required reviewer under repository **Settings → Environments** if you want a second approval before the release is created.

Do not use this mode for a version you intend to publish later with `publish=true`: that path rejects an existing GitHub release for the same tag. The Plugins Team does not upload approved plugins; the author commits every version, including the first. Deleting a mistaken release (and re-tagging deliberately) is the recovery step; the workflow never overwrites a release.

## Listing text updates without a release

The directory page is built from the `readme.txt` in the current stable tag. For changes that only affect the listing (FAQs, support links, tested versions), merge them to `main`, then commit that `readme.txt` by hand to both `trunk/` and `tags/<stable tag>/` in SVN. Keep the Stable tag unchanged and do not include plugin code. The SVN tag's `readme.txt` will then differ from the ZIP on the GitHub release. Changes to plugin code always need a new version.

## Failure and recovery boundaries

- Builds have read-only repository permission and no deployment secrets. Only the approved deploy job has `contents: write`; artifact access is scoped to that run. Checkout does not persist Git credentials. All external actions use full release-commit pins. Node 24, pnpm 9.15.0, PHP 8.1 and the committed pnpm/Composer locks are used; runners/tool patch versions are not a hermetic OS snapshot.
- Publication is serialized without canceling a running deployment. GitHub may replace pending concurrency entries; do not queue competing release ceremonies. Run-attempt-specific artifacts are never overwritten. If rerunning, rerun the **entire workflow**, download/test its new artifact, and approve again; a deploy-job-only retry intentionally cannot find a prior attempt's artifact.
- Neither preflight nor a concurrency group locks out manual SVN writers. Coordinate with other committers and do not mutate tags during a run. Existing versions are never intentionally overwritten. If SVN succeeded but readback or GitHub publication failed, **stop and inspect the remote state**; rerunning publication is expected to fail the existing-tag check. Finish recovery manually only with explicit authorization, verifying the already published bytes and original artifact. There is no automatic rollback or destructive retry.
- 10up's dry run needs an SVN checkout; these workflows do not use it. These workflows do not use 10up's ZIP builder or PHPCS action; existing WPCS is authoritative.
- Local checks can validate scripts, YAML and packaging. The first GitHub-hosted CI run, reviewer protection, artifact transfer/approval, authenticated SVN write/readback and GitHub release write/readback still require an explicitly approved push and future release. No remote execution is implied by local tests.

## Local validation

```sh
python3 -m unittest discover -s tests -p 'test_release.py' -v
pnpm lint
pnpm test
pnpm check
# test already built; this is the same packaging command used by pnpm package:
pnpm exec wp-scripts plugin-zip
python3 scripts/release.py candidate --archive block-almanac.zip --source . \
  --tag "$(node -p 'require("./package.json").version')" \
  --commit "$(git rev-parse HEAD)" --output /path/to/new/candidate-directory
```

Preserve an existing local `block-almanac.zip` before invoking the fixed-name packager. The validator checks every member's CRC, safe root/paths, duplicates, symlinks, excluded development/private files, required runtime/readable sources, version agreement and source-byte equality. It does not maintain a competing packaging manifest. Unit tests use temporary fixture files and mocks only, with no external writes.
