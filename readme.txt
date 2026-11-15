=== Block Almanac ===
Tags: blocks, style guide, theme, design tokens
Requires at least: 6.8
Requires PHP: 8.1
Stable tag: 0.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Generate a managed front-end showcase of your theme's blocks and design tokens.

== Description ==

Early development MVP. Insert the Block Almanac block into a page, generate examples, review and apply changes, then use WordPress's normal save/publish controls.

The catalog uses native frontend block rendering and an explicit safe core-block subset. It reports unsupported/contextual blocks instead of executing arbitrary callbacks. Theme design tokens remain live; changes to the specimen set require refreshing and saving the page.

== Installation ==

1. Place the plugin in wp-content/plugins/block-almanac.
2. Activate Block Almanac.
3. Insert the Block Almanac block into a new page.
4. Generate, review and apply the showcase. Preview before publishing.

== Frequently Asked Questions ==

= Does it support every installed block? =

No. The editor inventories registrations and explains exclusions. This MVP renders a safe core-block subset; third-party adapters are future work.

= Does refresh immediately change a published page? =

No. Review and apply the refresh in the editor, then save/update the page.

= What has been tested? =

Local Noma theme on WordPress 7.2-beta5 and PHP 8.5 only. Stable WordPress and older-runtime compatibility remain unverified. Not ready for directory submission.

== Changelog ==

= 0.0.1 =
* Initial local MVP: managed showcase, reviewable refresh, native specimens, token cards and coverage reporting.
