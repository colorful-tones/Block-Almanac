# Contributing to Block Almanac

Bug reports, first-use feedback, documentation improvements and focused code changes are welcome. Please keep discussion specific and respectful.

## Report a bug or share feedback

[Search existing issues](https://github.com/colorful-tones/Block-Almanac/issues) first, then [open an issue](https://github.com/colorful-tones/Block-Almanac/issues/new/choose):

- **Bug report:** explain what happened, what you expected and how to reproduce it. Include the plugin and WordPress versions, theme, and PHP version if known.
- **Feedback or improvement:** tell us what you were trying to do, where you hesitated and what would make it more useful. A proposed implementation is not required.

Reports are public. Remove credentials, private content, customer information and identifying details from screenshots and logs. Do not attach database exports or entire site backups.

Check the [user guide](docs/user-guide.md) for supported behavior and limitations. Missing previews can be intentional: Block Almanac does not execute every registered block, and custom providers/patterns require explicit developer integration.

## Before a code change

For a substantial feature or change to saved content, open an issue to discuss the problem and scope first. Small bug fixes and documentation corrections can go straight to a pull request. An idea or open issue is not a commitment to implement it or provide a response within a particular time.

Use a local or staging WordPress site, not production. The [developer guide](docs/developer-guide.md#development) is the source for setup, extension contracts, build commands and packaging. Development uses Node 24, pnpm 9.15.0 and Composer; installed release ZIPs do not need these tools.

## Send a pull request

1. Fork the repository if needed, then create a focused branch from current `main`.
2. Make one coherent change and explain the problem it solves. Avoid unrelated formatting, dependencies or features.
3. Preserve the block name, saved attributes, rendering safeguards and Generate → Review → Apply → ordinary WordPress Save separation. Discuss any required migration before changing those contracts.
4. Check the changed behavior and report what actually ran:
   - For runtime or tooling changes, use `pnpm lint`, `pnpm test` and `pnpm check` as appropriate. The [focused verification checklist](tests/README.md) explains real-editor/frontend checks and when PHP integration checks are useful.
   - For documentation-only changes, check wording, links and formatting; the full code suite is not necessary.
   - Keep tests focused on meaningful behavior and regressions, not a coverage target. State anything you could not verify.
5. Edit TypeScript source, not generated `assets/*.js` or `build/` files. Include regenerated outputs when runtime sources change; `pnpm build` generates them and `pnpm test` also builds before running tests.
6. Open the PR against `main` with a short summary and verification notes. Update relevant documentation, but leave version bumps, tags, releases and publication to the maintainer unless agreed separately.

Do not commit dependencies (`node_modules/`, `vendor/`), private `.ai/` material, credentials, local site data or generated ZIPs. Pull requests may need adjustment after review; discussion of a proposal does not guarantee it will be merged.
