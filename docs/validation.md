# Executed local validation

Full-system baseline: 27 November 2026. The contextual help release was verified on 30 November 2026; its results are recorded below.

| Check | Verified result |
| --- | --- |
| Backend integration and real HTTP suite | 599 checks passed on Windows PHP and Linux container PHP |
| Concurrent claim race | 100 independent sessions: one winner, 99 conflicts, one claim event |
| Desktop/mobile Chrome E2E | Fourteen checks passed at 1440px and 320px, including visual multi-person stage configuration, point-and-click connections, keyboard layout, full IT escalation/manual dispatch, senior takeover, directed comments, 18-chart analytics and session-filter reset, plus: intake/draft, comments, private file check/download, claim/completion, administration/workflow publication, manager SLA/reassignment/sharing/withdraw/reopen, summary-only observer access, saved report draft/archive, CSV/PDF downloads, dashboard drill-down, keyboard sign-in and no horizontal overflow |
| Angular production build | Passed, approximately 594 kB initial bundle |
| npm audit | Zero reported vulnerabilities |
| PHP syntax and Composer strict validation | Passed |
| Linux Compose smoke | Build, fresh/repeated migrations, 599 checks, readiness and UID 10001 passed |
| Blueprint reference tests | 12 passed |
| Development Compose | Migrated and healthy on localhost:8180, API :8186; worker/private storage enabled |
| Offline Compose | Migrated and healthy on localhost:8187 using cached images; backend isolated |
| Local recovery exercise | Separate restore matched all table counts/content digests, sequences and private-file manifest; authorized intake/claim/completion passed |
| Demo provisioning | Local fictional staff/workflow created; repeated run and production rejection tested |

The backend suite covers fresh/repeated/checksum-guarded migrations and upgrade with retained records; posting/role/scope expiry and revocation; Secretariat versus national access; sensitive clearance; immutable versions/history; idempotent intake; transactional rollback after injected event/outbox failures; bounded graph/condition validation; parallel joins and independence; task ownership and conflicts; business calendar/DST/holiday handling; requester reply/timer advancement; one-time escalation and notifications; credential change/MFA boundary/throttling; organization audit and optimistic updates; reassignment/candidate refresh/SLA pause; withdrawal/reopen runs; approval rejection; attachment quarantine, sensitive metadata, rejected downloads, integrity failure and production refusal of demo scanning.

MFA tests inject a strict dummy provider at the adapter boundary. Local attachment E2E uses the explicitly labelled dummy check, not real antivirus. The expected sanitized request_failed log during the injected outbox exception is part of rollback verification.

Browser tests create a dedicated disposable PostgreSQL/API/worker/storage/web stack and separate desktop/mobile sessions. Test credentials and traces remain ignored. They do not change existing development/offline accounts or passwords. During testing, CSP-blocked critical CSS, changing custom-field identities and decorative icon accessibility names were corrected and rerun successfully.

Linux image smoke checks, all tracked environment configuration, and final runtime checks are recorded with each delivered commit. GitHub CI has been authored but has not been verified running on GitHub. No public deployment, live nAuth/SMTP/ClamAV, hardware test, full accessibility audit, target-scale load/recovery result or complete blueprint sign-off is claimed. See [remaining local acceptance work](local_operations.md#recovery-and-remaining-acceptance-work).

Additional checks cover summary-only department CC/watchers, current posting/role/revocation/privacy filtering, inability to claim/export from summary authority, minimal deduplicated notices, bounded send-back and rollback on exhausted limits, independent manager read/action scope, overdue queues, and publisher-only simulation/review/publication without edit authority.

Saved report tests verify private ownership, idempotent creation, optimistic edits/archive, allowlisted filters, current ACL on each run/export and loss of results after revocation. CSV/PDF share filters and export grants. An independent pypdf parser validated PDF pages, literal escaping and accented text. Local webhook tests verify target allowlisting, rejected URLs/extra config, local-only enablement, no-delivery audit and duplicate suppression.

JSC sample conversion: 10 provinces, seven court/office levels, 19 stations, 14 departments, 18 positions, nine service workflows, 35 fictional role accounts and 37 requests installed locally. Verified legacy password-hash preservation, renamed usernames, explicit national versus station scope, hierarchy-cycle rejection and repeat installation without duplicate requests/events. Offline data backed up before conversion. Source scope and provisional internal reporting links are documented in [JSC sample operating model](jsc_samples.md).

After conversion, the populated offline dashboard showed 37 requests in a real browser. Offline backup/restore was rerun against the JSC dataset: all table/sequence/file manifests matched and the restored requester-to-agent workflow completed. The offline station manager had already changed its password before conversion; its chosen password and credential timestamp were preserved.


IT workflow acceptance (27 November 2026):

- Both local environments have the published Computer faults and IT support flow, 38 additional IT/executive accounts and nine worked requests. Eight examples remain active across station, province, help desk, manual dispatch and four specialist stages; one is resolved. The total local sample dataset is 46 requests.
- Checked automatic station assignment, four category routes, unmatched-category dispatch, provincial isolation, senior takeover/idempotency/stale conflicts, prior-claimant rejection, revoked intervention access, failure rollback, completed-ticket Secretary comments, directed recipient authorization, immutable ticket diagrams, independent national publication and bounded personnel search.
- IT head/deputy analytics each returned 14 authorized department tickets and 18 charts. Secretary/deputy analytics each returned 46 authorized tickets and 18 charts. Six representative logins per environment accepted their private initial credentials, enforced first-password change and were signed out; existing chosen passwords were preserved.
- Successful primary authentication refunds its attempt reservation while retaining prior failures. Regression checks covered 35 successful sign-ins on a shared IP, per-account failed-password limits, 30 failed passwords across different usernames, separately bounded MFA starts and the 15-minute login Retry-After response. The expanded browser suite passes without disabling these limits.
- Repeated IT installation preserved accounts, credentials and samples. The updated offline backup restored separately with matching every-table content/count digests, sequences and private-file hashes; requester intake/claim/completion passed in the restored copy. Source data remained unchanged.
- Final PHP syntax, Composer strict validation, 12 blueprint tests, Angular build, zero-vulnerability npm audit and offline/development/production Compose configuration checks passed. Both local web/API/worker stacks were healthy after the update.

See [IT workflow operating guide](it_workflow.md) for role accounts, private credential locations and configuration steps. These results establish the tested local workflows; public deployment and external services remain unverified.


Contextual help acceptance (30 November 2026):

- Angular production build and strict TypeScript checks passed (approximately 652 kB initial bundle). No dependencies, backend authorization or database schema were changed.
- All 18 real-backend Chrome browser checks passed at 1440px and 320px. The added checks cover page guides, search/no-match/reset, help preferences, keyboard focus return, Escape closing only Help, native-dialog help, preservation of unfinished ticket input and workflow stage explanations. Existing routing, analytics, privacy, sharing, reporting and intake checks also passed.
- Coverage checks confirmed 51 page/form/directory/workflow contexts and explanations for all 18 analytics charts. Visible field helpers retain label associations and read labels/validation attributes, not entered values. Read-only workflow fieldset help remains keyboard accessible.
- The updated frontend was installed in development (8180) and offline (8187); both served the verified bundle and passed API readiness. Backend runtime and existing credentials/data were retained.

See [contextual help](contextual_help.md) for usage and content maintenance.


Responsive workflow journey acceptance (30 November 2026):

- The journey now spans the ticket width. Recorded-stage cards use balanced rows, prioritize active work and show at most four initial stages on narrow screens or eight on larger screens; Show all expands history in normal document flow. Stage details open inline instead of a floating tooltip.
- Full route uses a responsive card grid with arrows drawn from the actual published connections. Selecting a stage highlights its incoming/outgoing paths and exposes labelled next-step buttons. Neither ticket view has a nested scrolling canvas. The workflow designer retains its editable canvas.
- Cards include the actual claimant name, current responsible role, status and available deadline. Future stages show their configured role/department and remain unassigned until claimed. The backend retains ticket-detail authorization and does not expose configured personnel audiences.
- The 605-check Windows PostgreSQL/HTTP suite passed, including route-owner/role/deadline authorization and the concurrent notification/account-lock regression. Actor mutations now use NO KEY UPDATE so notification foreign-key checks do not form a task-action deadlock; account changes still serialize.
- Angular production build, strict TypeScript and all 70 PHP syntax checks passed. The verified UI and backend were installed in development (8180) and offline (8187), and local route data/readiness checks passed without changing credentials or schema.

- All 20 real-backend desktop/mobile Chrome checks passed. Journey coverage includes 14 recorded stages with parallel history, retained active work, four/eight-stage compact limits, balanced desktop rows, inline details, Show all/compact, 11 published stages despite extreme saved canvas coordinates, actual claimant/future unassigned labels, highlighted SVG connections and no page overflow or nested journey scrollbars. Representative desktop/mobile screenshots were inspected.

Scenario guide and executable journey acceptance (30 November 2026):

- The 634-check Windows PostgreSQL/HTTP suite passed. New checks cover all 19 real scenario submissions, ten-row pagination, filters, published categories, scope-filtered worked examples, role-specific action discovery, current ownership, senior takeover, closed-stage suppression, help-desk routing, four approved dispatch destinations, authoritative action execution and production rejection.
- Repeated learning installation creates no duplicate requests or events and does not reset progressed stages or credentials. The guide and installer are limited to enabled local environments. Fresh UI requests continue through normal intake; guide instructions and example links add no authority.
- Angular production build passed with an approximately 698 kB initial bundle. All 74 PHP syntax checks, strict TypeScript and offline/development/production Compose configuration checks passed. No dependencies or database migrations were added.
- The verified `main-WQCSL23F.js` bundle and updated API were installed in development (8180) and offline (8187). Both passed readiness and served the verified bundle; API/worker/web containers were healthy. Each database now contains 65 requests after adding 19 normal starting examples. All existing user counts and credential-hash digests were unchanged. Repeat installation retained all 19 examples.
- Local runtime probes verified seven IT structure groups, all 19 published scenarios with authorized worked examples, and current-owner resolve/escalate/release descriptors in each environment. Production source delivery remains separate from a live deployment.
- All 22 real-backend Chrome checks passed at 1440px and 320px. Added coverage includes IT role explanations, ten-row loading/search, retained search after navigation, scenario steps, editable intake/submission, actual journey resolution, preview-only navigation, unavailable future stages, suppression of dispatch closure, fresh recreation and preservation of an unfinished draft. Route arrows no longer trigger repeated redraw/change cycles; preview buttons retain stable identities. Desktop journey/action and desktop/mobile scenario screenshots were inspected.

See [testing and recreation instructions](testing_scenarios.md) for the complete Hardware Specialist test, other service cases, accounts, private initial-credential locations and repeatable setup.


Document and camera checks (30 November 2026):

- All 656 Windows PostgreSQL/HTTP checks passed, including 22 new format/security cases. ZIP, DOM and fileinfo requirements are declared; the Linux image supplies ZIP/DOM. PHP syntax (76 files), strict TypeScript, Composer strict validation and the Angular production build passed.
- All four focused real-backend desktop/mobile document-camera checks passed. Coverage includes simulated photo capture/retake and stream shutdown, denied permission/native input fallback, supported documents, browser file-draft recovery, partial upload, a lost attachment response, retry after reload without duplication, exact downloaded DOCX bytes and invalid Office rejection.
- The broader 26-check run exposed test-account submission-budget exhaustion and timing limits on a busy host. Attachment scenarios now use a separate requester; production throttles remain enforced. Full-suite validation is not recorded as passed at this checkpoint.
- Updated API and main-DNZVJMFD.js were installed in development (8180) and offline (8187), with readiness and bundle checks. Existing user/ticket/attachment counts and credential-hash digests were unchanged.
- Physical camera hardware and live ClamAV remain unverified; local checking is explicitly labelled as a test adapter. See [documents and camera](attachments.md).


Page URLs, advanced analytics and final attachment acceptance (30 November 2026):

- All 681 Windows PostgreSQL/HTTP checks passed. Added coverage verifies 24 measures, complete chronological period windows, exact requester/current-owner filters, combined province/department/person scopes, foreign-department isolation, bounded staff search, selected-ID hydration and invalid/unauthorized requests.
- All 30 real-backend Chrome checks passed at 1440px and 320px on the final implementation. This supersedes the earlier partial document/camera checkpoint. The suite covers URL/session refresh, copied ticket links, Back/Forward, restored search and administration resources, unauthorized private links, invalid-session clearing, eight chart styles, exact tables, saved type preferences, staff/province/department filters, nonoverlapping axes, integer count ticks and no overflow/browser exceptions.
- Document checks include multi-format intake, browser file drafts, partial uploads, lost attachment responses and retry after reload, exact downloaded bytes, malformed document rejection and camera capture/retake. A forced transient camera restart verifies bounded recovery; permission denial is not retried. The scan-status check refreshes server state between bounded assertions rather than waiting on stale markup. Chart scenarios have independent source records and do not depend on camera-test success. Existing operational routing, authorization, sharing, reports, help and analytics checks also passed.
- The Angular production build (approximately 747 kB initial bundle), strict TypeScript, all 77 PHP syntax checks, staged diff checks and all three Compose configurations passed. The final UI bundle is main-3FDG7ASO.js. Representative chart and attachment screenshots were inspected.
- Offline (8187) and development (8180) serve the verified bundle and pass readiness, deep-page hosting and actual 24-chart/65-request runtime probes. API, worker and web services are healthy. Existing user/ticket/attachment counts and credential-hash digests are unchanged; no schema migration was added.
- Sessions remain tab-scoped and server-validated. URLs and staff filters never widen read/analytics/sensitive authority. Physical camera hardware and live external integrations remain unverified; local file checking is a labelled test adapter, not antivirus. Branch pushes are source delivery, not a verified public deployment.

See [navigation and analytics](navigation_analytics.md) and [documents and camera](attachments.md).
