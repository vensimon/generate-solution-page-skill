# Data contract reference

The canonical JSON Schemas are in the repository:

- `data/page-schemas/normalized-content.schema.json`
- `data/page-schemas/page-plan.schema.json`
- `data/page-schemas/page-spec.schema.json`

Use those files for exact validation. This reference explains the semantic contract.

## page-plan.json

```json
{
  "schemaVersion": "1.0",
  "componentRegistryVersion": "1.58.1",
  "source": {
    "name": "brief.docx",
    "mimeType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "blockCount": 12,
    "primaryHeading": "Source-provided page title",
    "languageFilter": {}
  },
  "generatedAt": "ISO-8601 timestamp",
  "provider": { "type": "codex-skill", "name": "generate-solution-page", "model": null },
  "items": [
    {
      "planItemId": "plan-001",
      "order": 0,
      "sourceBlockIds": ["block-001"],
      "originalContent": "verbatim source content",
      "recommendedComponentId": "banner",
      "confidence": 0.95,
      "status": "missing",
      "match": {
        "type": "exact",
        "reason": "The source is a page title and introductory statement.",
        "sourceStatus": "matched",
        "aiCreated": false,
        "requiresApproval": true,
        "approved": false
      },
      "missingFields": ["background.pc", "background.pad", "background.mobile"],
      "alternativeComponentIds": [],
      "orderReason": "Keep the original order.",
      "dataDraft": {},
      "generatedFields": [],
      "warnings": []
    }
  ],
  "unmatchedContent": [],
  "newComponentRequests": []
}
```

`componentRegistryVersion` must equal the exact `registryVersion` read from `data/component-registry.json` during the current task. The generator rejects a declared version that differs from its loaded registry. `source` copies the complete normalized source metadata (including non-visible `analysisText`) and adds `primaryHeading` from the first normalized heading block so importing a plan does not require re-uploading the business document. `analysisText` may contain Chinese for AI reasoning only; visible page data remains English-only.

When `source.planningDirectives[]` is non-empty, `page-plan.json` must additionally include a top-level `directiveResolutions[]` entry for each source directive:

```json
{
  "directiveId": "directive-001",
  "status": "applied",
  "targetPaths": ["shell.anchorNavCta"],
  "reason": "The table instruction requests a page-level navigation action, and its paired reference URL is used as the CTA destination."
}
```

`planningDirectives` are non-visible instruction metadata captured from table rows and can retain their source language. `applied` requires every paired reliable URL to appear in a declared page configuration; use `needs-confirmation` when the final mapping is unsafe to infer, or `not-applicable` only with a concrete rationale. This ledger keeps cross-column instructions visible to the planner and blocks silent omissions.

`originalContent` must be source text, not a summary. `dataDraft` may contain component-ready copy but must not include unverified facts. When the normalized source declares peer section headings, one plan item's `sourceBlockIds` must remain inside one such source section: include its heading and descendants only, never two named sections in one proposed component. This is a blocking pre-import rule for every planning host; `adapted` does not relax it.

## page-spec.json

```json
{
  "schemaVersion": "1.0",
  "metadata": {
    "title": "Page title",
    "slug": "page-title",
    "language": "en",
    "createdAt": "ISO-8601 timestamp",
    "updatedAt": "ISO-8601 timestamp",
    "sourceDocument": {}
  },
  "shell": {
    "header": true,
    "anchorNav": true,
    "anchorNavMode": "auto",
    "anchorNavCta": { "enabled": false, "label": "Contact Us", "destination": "url", "targetInstanceId": "", "href": "" },
    "footer": true
  },
  "sections": [
    {
      "instanceId": "banner-01",
      "componentId": "banner",
      "order": 0,
      "status": "missing",
      "confidence": 0.95,
      "match": {
        "type": "exact",
        "reason": "Approved exact match from the page plan.",
        "sourceStatus": "matched",
        "aiCreated": false,
        "requiresApproval": false,
        "approved": true
      },
      "data": {},
      "anchor": {
        "enabled": false,
        "role": "none"
      },
      "assetMeta": {},
      "sourceRefs": ["block-001"],
      "generatedFields": [],
      "missingFields": [],
      "warnings": []
    }
  ],
  "unmatchedContent": [],
  "newComponentRequests": []
}
```

`data` must follow the selected component's registered field paths. `assetMeta` uses resolved field paths such as `items.0.image` and records uploaded filename, MIME type, byte size, width, and height when available.

`metadata.language` is always `"en"`. Under `globalRules.outputLanguage`, `metadata.title`, visible values in `data`, and enabled `anchor.label` values must not contain Chinese characters. Chinese source content is filtered before planning rather than translated; the validator reports these as export-blocking errors. Link targets and asset/file/icon paths are excluded from the visible-copy check.

`generatedFields` contains resolved JSON paths. `sourceRefs` contains normalized block IDs. Together they allow users to compare generated helper text with the original business copy.

`match` records component provenance. `exact` uses a registered component directly; `adapted` uses a registered style for previously unmatched content and must preserve its full hierarchy. Unresolved content remains `unmatched` outside `sections` and tells the business team to contact the component owner. The planning workflow keeps `newComponentRequests` as an empty compatibility array.

Section padding is normally not editable page data. Every rendered section except Banner inherits `globalRules.sectionPadding`: PC and Pad normally use `40px` top/bottom and at least `24px` left/right; mobile normally uses `36px` top/bottom and `16px` left/right. Banner uses its component-specific safe area. Overview `stacked` without an image sets only the ending-divider bottom space to `0px`. Customer Story is the registered page-data exception: its `data.paddingTop.pc`, `data.paddingBottom.pc`, `data.paddingTop.pad`, and `data.paddingBottom.pad` default to `"40"` and allow only `"40"` / `"0"`; `data.paddingTop.mobile` and `data.paddingBottom.mobile` default to `"0"` and allow only `"0"` / `"36"`. Preserve all six values independently.

`anchor` is planned before approval and copied into the page spec. Banner uses `enabled: false`; normal content components use `role: "link"`; Contact retains `role: "cta"` for backward compatibility, while the actual right-side CTA is page-level `shell.anchorNavCta`. Every enabled ordinary anchor label is an AI semantic summary of at most two words, never a direct copy of a long section heading. `shell.anchorNavCta` contains `{ "enabled", "label", "destination", "targetInstanceId", "href" }`: use `destination: "page-anchor"` with the `targetInstanceId` of any actual rendered section (AI defaults to Contact when present), or `destination: "url"` with a reliable http(s) URL or relative page path for another page. These targets are mutually exclusive: page-anchor requires an empty `href`, while url requires an empty `targetInstanceId`. CTA text is independently editable at 1–60 characters and its rendered width follows the text. The editor adds one “Anchor Navigation” entry to the left page directory immediately after Banner; selecting it reveals link-label controls plus CTA enable, label, and one target control at a time. Deletion sets `{ "enabled": false, "role": "none" }`. The solution-page preview renders only the formal navigation and never these editor controls. If the CTA is disabled, incomplete, or its selected page target is absent, the runtime must not render or reserve space for it. On mobile overflow, the More control occupies only its 44px button width and has no fade mask, blank gap, or extra spacer before it; it sits directly beside the CTA when present or at the navigation's right edge when absent. The runtime shell also enforces the registered zero-gap sticky seam: the header stack is exactly 100px on PC and 80px on Pad/mobile, the 1px header divider remains inside the main-row height, and the hidden header bottom plus sticky navigation top both resolve to viewport 0px.

For components listed in `globalRules.sectionHeadingDescription`, `data.description` is optional. Preserve source-provided text when present; otherwise omit it or use an empty string without adding it to `missingFields`. The renderer must use the registered default 12px `heading`-to-`description` gap only when non-empty text exists, apply any registered device exception such as Banner M at 24px, and reserve no subtitle space when it does not.

Overview uses optional `data.paragraphOne` / `data.paragraphTwo`, not the generic `description` field. In `stacked`, a supplied `data.image` keeps the source's natural aspect ratio: the runtime sets only the width to the active PC / Pad / M content well and must not crop it, add a fixed ratio, or request replacement dimensions. `split` continues to use its registered 16:9 image slot; on M it stacks image above copy and left aligns the heading. An optional `data.cta` may contain `{ "label", "href", "position" }` in either layout, but only emit it when source evidence explicitly contains both action text and a reliable target. `position` is `"after-copy"` by default or `"after-image"` only for an image-specific `stacked` action; `split` always renders the action below its body. In no-image `stacked`, `data.showDivider` defaults to `true`; set it to `false` only when the ending divider should be removed, which restores normal bottom padding.

For Banner, `data.cta` is all-or-nothing: both `cta.label` and a reliable `cta.href` must be present or the entire object is omitted. The same pair rule applies to each innovation `data.buttons[]` item and to a non-video `data.mediaAction`; an inline-video play label may omit `mediaAction.href` because it is not navigation. The plan validator additionally requires the exact action text and target to appear in that Banner plan item's `sourceBlockIds`. Empty URLs, a bare `#`, component-library destinations, and guessed links are invalid and must never render a Banner entry.

For Benefits, always write an explicit `data.layout`. Automatically use `icon-grid` when there are 2–6 items and every item contains only a non-empty `title` plus one string `description`. Titles normally stay below 30 English letters; 40 title letters and 150 description letters are automatic-selection suggestions. Icon asset fields do not count as extra content. Use `alternating-cards` for every other automatic result, including an item count outside 2–6, extra highlight paragraphs, bullets, CTA, image context, multiple description segments, or any other meaningful item field. When an operator explicitly retains `icon-grid`, copy-length overflow is a warning and does not block generation. Store non-list extra highlights in ordered `data.items[].highlights[]`; store nested source choices that need list treatment in ordered `data.items[].bullets[]`. `media-cards` is manual-only: preserve it when an operator explicitly chooses it in the plan or page editor, but never select it through AI or local fallback logic. Never copy source-document marker colors into page data or styles. The component renders bullet markers in the corresponding description color (default `#707070`, never `#0060BF`) with a `1em` marker size that follows the unordered-list text. On mobile, `icon-grid` is one item per row and `media-cards` use `8px` rounding on all four outer corners; PC and Pad stay unchanged.

For every registered inline-link field, source-provided reliable inline links use exact `[linked text](URL)` while retaining the full original sentence and the linked fragment's original semantic location. The renderer creates a safe anchor only for the linked fragment, with `#0060BF`, hover/focus underline, and `_blank` plus `noopener noreferrer` for off-page URLs. Surrounding text uses its normal component color, and Markdown brackets, parentheses, and URLs must never be visible. Benefits `innovation-tabs` does not accept Markdown links in item descriptions because its description is contained by a tab button; choose another Benefits layout or retain the source as requiring confirmation.

For Products, keep a reliable source `data.heading` intact and write any shared source introduction to `data.description`. Explicitly set `data.layout` to `link-cards` or `detail-cards` and `data.mobileColumns` to `"2"` for every Products section. Use `link-cards` only when every item has at least one reliable `links[]` and no item has `features`, `description`, `body`, or `cta`; otherwise use `detail-cards`. Adapted application scenarios always use `detail-cards`. Mixed content falls back to `detail-cards` unless the source hierarchy supports splitting the group. A link-card item requires `title + links[]`. A detail-card item requires `image + title`; `links`, `features`, `description`, and `cta` are optional. Detail-card model links are absent by default and appear only when the source explicitly provides model labels with reliable URLs. Use `features` for short comparable points, `description` for complete sentences or paragraphs, and `links` for multiple explicitly source-provided models within a category. Each `links[]` item requires a reliable `label` and `href`; feature bullets render at most two lines with an ellipsis and a native title for full rendered text on hover, so paragraph copy must not be forced into that capped field and URLs must not be discarded. Preserve a reliable link attached to only part of long copy as `[linked text](URL)`. The renderer styles linked titles as `#19191A`, model links as `#707070` by default and `#19191A` + underline on interaction, and inline linked fragments as `#0060BF`. On mobile, link-card model links use Open Sans `12px / 20px / 400` and fill the current line before splitting an unspaced model string. `link-cards` retains the registered image slot and `#E5E7E9` missing-image placeholder but does not render explanatory copy or CTA. `detail-cards` keep the order `image → title → optional model links → optional features → optional description → optional CTA`; PC, Pad, and M default two-column mode use the tallest card's height for every card in the section. M `mobileColumns: "1"` is a manual override and uses natural card heights; double-column gaps are 12px. Capability Grid likewise defaults to `mobileColumns: "2"` with a manual `"1"` override; Case Studies defaults to `mobileColumns: "1"` with a manual `"2"` override, whose two-column gap is 12px. Anchor each complete per-item CTA 20px from its own card bottom.

For Resources, merge all same-normalized-title entries into one `items[]` card before enforcing the 1–6 distinct-category limit. Keep every `links[]` entry in source order and show all of them in that card: never split a category or discard entries after five. A group with more than five links is valid and must produce a non-blocking long-list warning in the generated page's validation/export reminder. PC and Pad cards in one section remain equal to the tallest card. Mobile renders one card per row and each card uses its own natural content height. `items[].icon` may remain `null`: runtime resolves the registered resource icon library in the order manual asset, group title, link labels, placeholder. An editor-uploaded icon overrides the automatic result.

For Contact, when a brief calls for a lead form, deep-copy the registered `exampleData` into `data` as the editable default. The business user may edit the Contact heading and introduction during plan confirmation. Keep `data.form.schema: "fixed-lead-form-v2"` protected. The fixed form excludes Target speed / `targetSpeed`, and its privacy checkbox aligns to the first line of the label. Render the registered consent text with [Terms and Conditions](https://www.fs.com/policies/terms_of_use-p0015.html) and [Privacy Policy and Notice at Collection](https://www.fs.com/policies/privacy_notice-p0014.html) as two independent links. Country/Region, Phone, Business Category, and Application Scenario remain optional; Phone is initially empty and has no placeholder. All three selects stay runtime-owned by the registered Contact Web Component and share `formRules.selectPopup` (trigger-width, `96–282px`, `4px` radius, `12px` gap, downward-first collision flip, `36px` rows, and `#F6F6F8` hover/selected state). Exactly one select popup may be open; opening a different select or losing focus closes the active popup. Only Country/Region is searchable and keeps its `8px` search gap, clear action, and `no matching data`; Business Category and Application Scenario have no search control. Country/Region preserves the registered 195-country order: 12 pinned countries first (United States, United Kingdom, Canada, Australia, France, Germany, Spain, Italy, Netherlands, India, Brazil, Switzerland), followed by 183 unique A–Z countries. The page spec must not replace them with native/static selects, shorten or reorder their registered options, or override the common popup contract.

For FAQs, preserve a reliable link attached to part of `data.items[].answer` as `[linked text](URL)`. The renderer converts only safe link targets into anchors, styles the linked fragment `#0060BF`, and keeps surrounding answer text `#707070`; hover/focus adds an underline. A DOCX relationship target is source data, not an AI-generated field.

All reliable links and CTAs that leave the generated page render with `target="_blank"` and `rel="noopener noreferrer"`, regardless of a source `target` value. In-page `#` anchors, `mailto:`, `tel:`, and non-navigation form controls are explicit exceptions and retain their existing interaction behavior.

Asset slots store `null` or an empty value when the source provides no asset. Render image placeholders with the registered image ratio and outline; render complex-icon placeholders as circles at the registered dimensions. Both use `#E5E7E9` unless an explicit component exception applies. Resources is the approved automatic icon-slot exception. Customer Voice `image` is an optional page-data asset slot: write a reliable source image only when present; when empty, the component uses its responsive `defaultAssets`. Its quote mark remains a protected component-internal default.

When Products is adapted for application scenarios, set `data.layout` to `detail-cards`, preserve each scenario as an ordered `items[]` entry with required `title`, complete `description`, and required image slot. When the source has no image, use `image: null`, keep the registered gray placeholder visible, and add the resolved item path to `missingFields`. Mark the section as adapted and keep the resolved source record under `unmatchedContent`.

## Placeholder and missing values

- Missing asset: `null` or absent field.
- Missing string or URL: empty string or absent field, plus its path in `missingFields`.
- Unmatched content: omit unresolved records from `sections` and preserve them under `unmatchedContent`. If a record is later resolved with a registered style, retain it with `resolution: "adapted"` for traceability.
- Background: use a registry option; do not add a field to fixed-background components.
