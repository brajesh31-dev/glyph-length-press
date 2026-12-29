# Glyph Length Press

![Original code-unit and cluster ribbon proof](site/art/cover.svg)

An original editorial native text-length laboratory. [Visit the site](https://brajesh31-dev.github.io/glyph-length-press/) after verified hosted deployment. Compare the same real maxlength on a single-line input and textarea, actual user typing and synthetic programmatic assignment, Unicode measurements, and an independent explicit Apply gate. It is not a general-purpose Unicode segmentation test suite.

## Contents

- [Three measurements](#three-measurements)
- [Native constraints and actual values](#native-constraints-and-actual-values)
- [Synthetic reference cases](#synthetic-reference-cases)
- [Draft and applied proofs](#draft-and-applied-proofs)
- [Run and verify](#run-and-verify)
- [Accessibility, privacy and provenance](#accessibility-privacy-and-provenance)

## Three measurements

Four canonical pages provide original editorial cover, illustrated proofs, interactive length bench and method notes. A separate custom404 is excluded from sitemap. Five original local SVG illustrations supply warm paper, navy ruled typography, muted jade and brass spans.

UTF-16 code units are the native HTML maxlength measure. A supplementary Unicode scalar requires two code units. Unicode scalar values exclude unpaired surrogate code units; the model detects malformed UTF-16 and declines to report scalar or grapheme counts for malformed text.

Grapheme clusters often consist of multiple Unicode scalar values. The host Intl.Segmenter with granularity grapheme provides the actual observed spans. If unavailable, the app states cluster measurement is unavailable instead of inventing boundaries. Curated reference cases are not a universal segmentation conformance oracle, and host Unicode/ICU versions may differ.

## Native constraints and actual values

Two actual native text controls share maxlength 4, 8 or12. The single-line input strips newlines during native value assignment; the textarea preserves line feeds. The native receipt reads actual maxLength and validity.tooLong. HTML constraint validation distinguishes user-edited versus programmatically assigned values. The programmatic fixture button deliberately sets DOM value without simulating typing, so a value may exceed maxlength while the user's native insertion would be limited. The native flag is observed directly, not assumed to enforce programmatic assignments.

Changing native maxlength alone does not silently truncate existing values; the current values are retained, observed, and evaluated by the separate application gate. Draft text may temporarily exceed the limit through a synthetic programmatic fixture; Apply checks both raw actual field values independently using code-unit length and well-formedness. This is an educational local comparison, not a backend validation or security boundary.

## Synthetic reference cases

| Fixture | UTF-16 units | Scalar values | Observed cluster reference |
|---|---:|---:|---:|
| ABC | 3 | 3 | 3 |
| e + combining acute | 2 | 2 | 1 |
| 🙂 | 2 | 1 | 1 |
| 🇮🇳 | 4 | 2 | 1 |
| 👩‍💻 | 5 | 3 | 1 |
| कि | 2 | 2 | 1 |
| A + LF + B (textarea) | 3 | 3 | 3 |
| ABCDEFGHIJKLM | 13 | 13 | 13 |

The last deliberately exceeds every offered maxlength when assigned programmatically. The LF fixture results in AB for native single-line value and A LF B for textarea. These examples are independently chosen synthetic strings, not personal information or copied corpus. The test also uses an empty string, A + supplementary face + combining sequence, and malformed surrogate cases.

## Draft and applied proofs

The bench has two actual draft controls and two separate applied visual receipts. Initially both AB, maxlength8. Typing, fixture assignment or changing the limit affects only draft. SVG upper ribbon renders each UTF-16 unit as a cell at x8+20i, y12, width18, height29 with hexadecimal unit label; cells over the limit have red stroke width2. Lower ribbon renders actual host grapheme spans at x8+20 start, width20(end-start)-2, y49, height24. All visual information is repeated by literal numeric receipts. No glyph shaping engine or actual typesetting output is implied.

```mermaid
flowchart TD
  Applied[Applied field pair and limit] --> Edit[Native typing or programmatic fixture]
  Edit --> Observe[Read actual field values and validity]
  Observe --> Measure[Units scalars and observed spans]
  Measure --> Apply{Explicit local Apply gate}
  Apply -->|Invalid| Draft[Retain draft and applied unchanged]
  Apply -->|Valid changed| Save[Record previous full snapshot]
  Apply -->|Valid unchanged| Draft
  Save --> Applied
  Applied --> Undo[Undo previous pair and limit]
  Applied --> Reset[Original AB pair limit8 history cleared]
```

The independent application gate permits only well-formed native field representations within common maxlength. It bounds analysis to24 units for synthetic study. No actual form data is transmitted; form submit default is prevented. Changed Apply records the full previous pair and limit. Undo restores both field values and prior limit; Reset restores initial and empty history. No persistent storage.

## Run and verify

Use modern Node for model tests and serve site/ over local HTTP for browser modules.

```sh
npm test
```

The source fixture checks independent explicit curated units/scalars/spans, supplementary UTF-16 hex and Devanagari reference counts, malformed unpaired surrogates, exact bounds, and 363 finite synthetic line/area/limit cases against a separate explicit oracle. It checks changed versus rejected Apply and prior snapshot retention.

The pinned Pages workflow runs Node and pinned Playwright against an existing Chromium browser. Eight journeys use viewport1280/768/390/320 × both motion preferences, real homepage navigation, actual native input/textarea maxLength, actual user key typing and text insertion, synthetic paste via an isolated test-runner clipboard (no user clipboard), exact inputType/maxlength outcome, actual displayed UTF-16 and cluster geometry, over-limit programmatic fixture versus native flag, no silent truncate on limit change, line-break sanitization, original combining/emoji/Devanagari cases, invalid Apply isolation, Undo/Reset, all routes/custom404, overflow, local GET requests and page errors. No claim about every OS input method or universal browser behavior. Actual hosted results must be recorded after execution. CodeQL scans JS/TS and Actions with full JS extraction enabled.

## Accessibility, privacy and provenance

Native input, textarea and select have explicit visible labels. Native maxlength/tooLong and mathematical receipts appear as text; SVG grouping is supplemental. Focus outlines are visible, controls stack at narrow widths, native keyboard behavior remains intact. The app never reads clipboard, network search, account, uploads, personal data, analytics, storage or remote submission. Use only invented text. Isolated hosted browser fixture may write only synthetic test text to its runner clipboard. Static hosting may retain ordinary access logs. No sound.

Primary references: [WHATWG HTML maxlength](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#limiting-user-input-length:-the-maxlength-attribute), [Unicode UAX #29 segmentation](https://www.unicode.org/reports/tr29/) and [W3C WAI input validation](https://www.w3.org/WAI/tutorials/forms/validation/). [Framer Halden official listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy only. Independent artwork, source and prose. No copied corpus, template assets, layout or affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)

## Verified deployment checkpoint — 29 December 2026

Exact source [c1052b6ac](https://github.com/brajesh31-dev/glyph-length-press/commit/c1052b6acfc82b510b64063a41af4e6ecd13d9bd) passed [Pages](https://github.com/brajesh31-dev/glyph-length-press/actions/runs/52617979757): two Node tests and the complete eight-journey hosted Chromium fixture, including real native typing, synthetic runner-only clipboard paste, and actual length/receipt/geometry assertions. [CodeQL](https://github.com/brajesh31-dev/glyph-length-press/actions/runs/52617979703) passed both jobs, with full extraction of four JavaScript files and two Actions workflows. Four vulnerability, malware, code and secret scanning open-alert lists each showed zero at inspection; that point-in-time result is not a security warranty.

Independent published-source checks passed 8,567 assertions across 12 explicitly expected grapheme examples, 23 synthetic sample values and 2,116 snapshot states, including 6,348 Apply comparisons, malformed UTF-16 and CR/LF distinctions. Direct live testing (without accessing any clipboard) confirmed native maxlength 4 typing ABCDE yielded ABCD; Apply committed history1. A programmed WOMAN TECHNologist ZWJ fixture had 5 UTF-16 units, 3 scalars and 1 cluster with native tooLong false, actual red excess stroke #a23c2c and rejected app gate. Attempting Apply retained the original applied cells/history1. Raising the native limit to 8 allowed Apply and history2; lowering it to 4 retained both values and rejected the draft. The line-break fixture produced AB in the single-line input and A/LF/B with three units in the textarea. Undo restored ABCD/limit4/history1 and Reset restored both AB/limit8/history0. All values are invented; hosted clipboard tests used only fabricated runner text, not a user's clipboard. Observed grapheme examples are not a universal segmentation conformance claim.
