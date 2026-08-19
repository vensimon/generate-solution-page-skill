# Component matching reference

## Source of truth

Always derive decisions from `data/component-registry.json`:

- `suitableContent` and `unsuitableContent` describe semantic fit;
- `aiHints.keywords` provide supporting evidence, not a keyword-only decision;
- `aiHints.decision` and `confidenceThreshold` define component-specific guidance;
- `requiredFields` determine `ready` versus `missing`;
- `optionalFields` define allowed enhancements;
- `itemRules`, `ctaRules`, `imageSlots`, and `responsive` define constraints.

Do not maintain a parallel list of keywords or thresholds in this reference.

## Decision procedure

For each grouped content block from exactly one explicit source section:

1. Compare its intent and structure with every registered component.
   Do not widen the group across another peer source heading to improve a candidate fit. A separate named source section needs its own exact/adapted/unmatched decision, even when the same component can render both sections.
2. Reject candidates contradicted by `unsuitableContent`.
3. Check whether the required data shape can be populated from explicit source facts.
4. Apply `globalRules.innovationStylePreference` before ordinary layout fallback. When `source.styleDirectives.innovation.requested` is true, inspect every semantic-match candidate's registered `layoutOptions` for `styleFamily: "innovation"`. If its `stylePreference` data shape preserves the source facts and hierarchy, select that innovation layout before standard or other automatic layouts. Missing assets named by `missingAssetSlotsAllowed` stay null, use their registered placeholders, and are listed in `missingFields`; missing copy or unsupported structure does not justify forcing the style. An operator-selected valid layout remains higher priority. This registration convention applies to future innovation variants automatically.
5. Apply `globalRules.fallbackMatching` in its declared order:
   - `exact`: semantic intent and structure fit a registered component without restructuring;
   - `adapted`: exact fit fails, but a registered component style can preserve all key facts, heading/list hierarchy, source order, and item relationships. Set `sourceStatus: "unmatched"` and explain the adaptation in `match.reason`;
   - `unmatched`: no registered exact or adapted style can preserve the source. Preserve the original content and reason, and tell the business team to contact the component owner.
6. Never choose `adapted` by deleting essential content, flattening nested options, inventing facts, or changing the meaning merely to satisfy an existing data shape.
7. Assign confidence from `0` to `1` and explain ambiguous cases in `warnings`.
8. List up to two genuine alternatives; an empty list is valid.
9. Set status:
   - `ready` when required values are reliable and present;
   - `missing` when the semantic match is good but required values are absent;
   - `unmatched` only when `match.type` is `unmatched` and no component enters the page.

Every plan item and generated section must retain this provenance:

```json
"match": {
  "type": "adapted",
  "reason": "The Benefits high-information alternating layout preserves all six buying dimensions and their nested option lists.",
  "sourceStatus": "unmatched",
  "aiCreated": false,
  "requiresApproval": true,
  "approved": false
}
```

The planning workflow never creates a component request. A component added later by its owner can participate only after it exists in the formal registry; the business brief must then be re-planned or re-imported.

Asset slots that are intentionally filled manually still appear in `missingFields` when the registry marks them required. This preserves the distinction between “the copy is matchable” and “the component is export-ready.”

## Data fidelity

Copy business facts closely. Light editing for grammar and component length is allowed only when meaning is unchanged. Preserve exact product names, numeric specifications, links, and contact details.

The page-output language is English. Work only from the English-normalized source contract: Chinese-only source content has already been excluded, and Chinese portions of mixed lines have been removed. Do not translate or reconstruct that filtered content. `metadata.title`, visible component data, and enabled anchor labels must remain free of Chinese characters; asset paths, icon paths, and URL targets are excluded from this copy rule.

AI-generated section headings, action labels, Alt text, and enabled anchor-navigation labels must be useful but conservative. Anchor labels are semantic summaries of at most two words, never copied from a long section heading. Store generated data-copy JSON paths, for example:

```json
"generatedFields": ["heading", "items[0].imageAlt", "items[0].cta.label"]
```

If a CTA target is missing, a generated CTA label does not make it ready. Leave the target empty and report it as missing.

## Banner action evidence

Banner has a stricter rule than other optional action fields. Generate `cta` (standard), each `buttons[]` entry (innovation), or a non-video `mediaAction` only when the same contributing source blocks explicitly contain both the displayed action text and a reliable target. The pair must be copied as-is apart from registered arrow-decoration cleanup. Do not promote `UPS+`, `CTA`, `Learn More`, an isolated label, a DOCX table remnant, or an inferred destination into a Banner action. If the pair is incomplete, omit the whole action object/entry—do not emit an empty `href`, bare `#`, component-library link, or guessed URL.

For components listed in `globalRules.sectionHeadingDescription`, section-level `description` is optional and must not be invented to fill the layout. Use it only when the source provides a reliable shared introduction, scope, positioning statement, or usage purpose. Its presence never changes component matching readiness because the field is optional.

## Product content mapping

When the selected component is Products, preserve a reliable source section heading in full even when it exceeds the recommended length but remains within the maximum; allow natural wrapping instead of rewriting it. Put a source-provided shared introduction, positioning statement, or selection scope in section-level `description`.

A `link-cards` item requires a title and at least one reliable model link. A `detail-cards` item requires an image slot and title; feature bullets, value copy, model links, and CTA are optional. Use `features` only for short, independently comparable points. Use `description` for complete sentences, paragraphs, application explanations, or value copy, and preserve that copy without line truncation. When only a field inside longer copy has a reliable link, preserve it as `[linked text](URL)` rather than linking the whole paragraph. Detail cards hide model links by default; only when a category explicitly contains source-provided model names with reliable URLs should you preserve them in source order as `items[].links[]` with `label` and `href`. Do not concatenate them into the card title, copy demo models, or discard their URLs. Never place paragraph copy in `features` merely to satisfy readiness.

Choose one Products layout for the entire matched section and write it to `data.layout`. Select `link-cards` only when every item contains one or more reliable model `links[]` and no item contains `features`, `description`, `body`, or `cta`. Select `detail-cards` as soon as any item contains explanatory content or the section is an adapted application scenario. Mixed content must use `detail-cards` or be split only when the source hierarchy supports separate sections. `link-cards` retains the registered image slot and placeholder but renders no explanatory copy or extra CTA.

For `detail-cards`, keep the fixed content order `image → title → optional model links → optional features → optional description → optional CTA`. If the source omits the required product image, store `image: null`, add that item path to `missingFields`, and keep the registered gray placeholder visible. PC, Pad, and M default two-column cards in the Products instance use the tallest card's height; write `data.mobileColumns: "2"` for the AI default and use natural heights only after an operator selects M `"1"`. Capability Grid has the same M default; Case Studies defaults to M `"1"` and can be manually changed to `"2"`. All those two-column M layouts use 12px gaps. Evaluate CTA per item; a complete label + reliable URL pair is anchored 20px from its own card bottom, while an absent CTA creates no node or placeholder.

Use the registered Products link hierarchy: linked card titles are `#19191A`; model links are `#707070` by default and `#19191A` with underline on hover/focus; linked fragments inside complete sentences or paragraphs are `#0060BF`. Do not apply inline-link blue to card titles or model-link lists.

On mobile, `link-cards` model links use Open Sans `12px / 20px / 400`. Wrapping is allowed, but the component must fill the current line before breaking an unspaced model string; do not prefer a legal-hyphen break that leaves a standalone `FHD-`.

## FAQ inline-link mapping

When the selected component is FAQs, preserve a reliable source link attached to only part of an answer as `[linked text](URL)` in `items[].answer`. DOCX relationship targets count as source data and must survive normalization. The renderer must create a safe anchor only for the linked fragment, use `#0060BF`, and add an underline on hover/focus while the surrounding answer remains `#707070`. If no reliable URL exists, keep ordinary text and report the missing target; never invent one.

## Global inline-link fidelity

For any component field registered for inline links, preserve the entire source sentence and exact `[linked text](URL)` at the fragment's original semantic location. The static validator rejects a plan that drops the URL, moves the fragment into a CTA or unsupported field, or retains it only as plain text. At render time only `linked text` is visible as a `#0060BF` anchor; surrounding prose retains its ordinary component color and Markdown brackets, parentheses, and URLs are never visible.

## Benefits inline-link mapping

For Benefits, preserve a reliable source link attached to a shared introduction, item description, supporting highlight, or bullet as `[linked text](URL)` in `description`, `items[].description`, `items[].highlights[]`, or `items[].bullets[]`. The component must render only the linked fragment as a safe `#0060BF` anchor, underline it on hover/focus, and force off-page links to `_blank` with `noopener noreferrer`; never leave Markdown syntax visible or convert the source fragment into a CTA. Benefits `innovation-tabs` item descriptions sit inside a tab button and cannot contain a nested link, so such content requires a different registered Benefits layout or confirmation.

Products `detail-cards` may also be used as an `adapted` visual style for 2–6 independent application scenarios only when every scenario maps completely to `image + title + description` and no hierarchy or fact is lost. A missing source image remains a required null image slot with a gray placeholder and a `missingFields` entry. Such a section must keep `sourceStatus: "unmatched"`, use `match.type: "adapted"`, and explain the adaptation. This does not make application scenarios an exact Products semantic match.

## Product CTA item rule

Read `ctaRules` from the selected Products rule. `link-cards` never receives an extra CTA. For `detail-cards`, configure CTA independently for an item only when that card has both a label and a reliable source-provided link. Omit incomplete CTA values from that card without suppressing valid CTAs on other cards. Anchor each rendered CTA 20px from its own card bottom. PC, Pad, and mobile equal-height cards align displayed CTA baselines. A product title link and a Product CTA link may use the same reliable source URL when the business brief clearly intends that destination.

## Resources responsive height

Resources card height is a device rule, not a matching criterion. Before matching its layout, merge entries with the same normalized category title into exactly one card and retain every link in source order. Do not split a category or truncate after five links; six or more links continue down that card and receive a non-blocking validation/export reminder. The 1–6 card rule is for distinct categories after grouping. Keep all cards in a section equal to the tallest card on PC and Pad. On mobile, each single-card row uses its own natural content height; never add content or blank space to equalize the mobile cards.

## Resources icon library

Resource icons do not change the component match. Keep `items[].icon` null or absent unless the source or editor provides a custom asset. At render time follow `globalRules.resourceIconLibrary` exactly: manual `icon`/`iconSrc`/`iconPath`, then `items[].title`, then `items[].links[].label`, then the registered `36×36` circular empty slot. Automatic matching is limited to the seven `resources.resourceIconLibrary.entries`; if neither title nor content maps to one of them, leave the slot empty for an editor upload instead of choosing the nearest icon.

## Customer Story

Match Customer Voice exactly only when the reliable source provides one attributable customer quotation and an author, role, or organization signature that can be preserved in `quote` and `author`. Never create, merge, paraphrase, or extend a testimonial. The heading may come from the source or the globally permitted generated heading path. Write a source-provided customer-testimonial background only to optional `image`; otherwise omit it or set it to `null`, allowing the component's registered responsive `defaultAssets` to render. Never copy `imageSlots.example`. Unless an operator explicitly changes spacing, write the six registered defaults independently: PC / Pad top and bottom are `"40"`; mobile top and bottom are `"0"`.

## Benefits layout decision

When the selected component is Benefits, read and execute its `layoutDecisionRules` before writing `dataDraft.layout`.

- Count English letters with `[A-Za-z]`; whitespace and punctuation do not count toward the letter thresholds.
- Use `icon-grid` when there are 2–6 items and every item has exactly one non-empty `title` and one non-empty, single-segment `description` as its sole meaningful copy. Titles normally stay below 30 English letters; 40 title letters and 150 description letters are automatic-selection suggestions. `icon`, `iconSrc`, `iconPath`, and `iconAlt` are asset metadata and do not disqualify compact content.
- Use `alternating-cards` for every other automatic result. This includes an item count outside 2–6; multiple description segments; non-list supporting highlights; bullets; CTA; image context; inline action fields; or any other meaningful field beyond the compact title and description. When an operator explicitly retains `icon-grid`, copy-length overflow remains a non-blocking warning.
- Preserve non-list supporting highlights in ordered `items[].highlights[]`; render them as ordinary paragraphs rather than inventing bullet markers.
- When `source.styleDirectives.innovation.requested` is true and the source preserves the registered Benefits innovation shape (a heading plus 2–6 item titles and descriptions), select `innovation-tabs` before applying compact/high-information fallback. Keep missing `items[].icon` and `items[].image` as null, add every missing slot to `missingFields`, and rely on the registered placeholders. Otherwise do not force innovation-tabs.
- Never let AI or the local rule preflight select `media-cards`. It remains a registered option solely so an operator can switch to it in the plan layout selector or the page editor. Once the operator selects a valid layout, keep that explicit value unless the operator changes it again.
- For an approved adapted selection guide, preserve its shared introduction in `data.description`, each dimension's main explanation in `items[].description`, non-list supporting copy in `items[].highlights[]`, and nested choices in ordered `items[].bullets`; the automatic result is `alternating-cards`.
- Benefits bullet markers are component styling, not source formatting: ignore the business document's marker color and render every marker in the corresponding description color (default `#707070`, never link blue) at `1em`, matching the unordered-list text size.
- Missing icon assets do not change the layout decision. Keep `icon: null`; Resources may resolve an approved registered icon from group semantics, while every unmatched slot renders the standard circular placeholder.
- On mobile, render `icon-grid` as one item per row and render `media-cards` with `8px` rounding on all four outer corners. These device rules do not change layout matching and do not alter PC or Pad.
