# Test scenarios and repeatable requests

- Open **Test scenarios** from the sidebar at `http://localhost:8187` (offline) or `http://localhost:8180` (development).
- **Steps and examples** explains who acts, what to do and the expected result. Worked examples are filtered by your current ticket access.
- **Create fresh request** opens the normal editable request form. It does not submit automatically or copy another person's posting, ownership or history. Confirm your own posting, change the asset/service reference, review the details and select **Submit ticket**.
- Closing an unfinished request preserves its draft. Starting another scenario asks before replacing that draft; cancelling keeps the original input.
- The guide is enabled only in local environments with local integrations enabled. It does not grant access or provision production data.

## Understand the IT structure

```mermaid
flowchart TD
    R[Staff member reports a fault] --> S[Station IT officers: automatic primary assignment]
    S -->|Unresolved| P[Principal IT Officer: origin province]
    P -->|Unresolved| H[Principal help desk]
    H --> C{Reported issue category}
    C --> E[Systems Engineer]
    C --> A[Systems Analyst]
    C --> W[Hardware Specialist]
    C --> D[Database Specialist]
    C -->|Other| M[Help desk chooses an approved specialist]
    M --> E
    M --> A
    M --> W
    M --> D
    S -->|Resolved| X[Issue resolved]
    P -->|Resolved| X
    E --> X
    A --> X
    W --> X
    D --> X
```

- Several people or positions may belong to each stage. The primary station officer is chosen automatically from currently eligible staff using active workload.
- The same-province principal can take over station work. Published intervention groups allow the head/deputy of IT and designated specialists to act on lower stages. At specialist stages, the head and deputy may intervene.
- The Secretary and Deputy Secretary have explicit national oversight, comments and analytics. They can direct an update to authorized personnel at any stage, including after closure, without claiming an IT repair.
- **IT structure and roles** shows account patterns, geographic scopes and responsibilities. Configure actual people through **Administration** and multi-person audiences/intervention groups through a new **Workflows** version; simulate and obtain independent publication. Existing requests retain their original version. See [IT configuration](it_workflow.md#configure-visually).

## Work buttons versus route previews

1. Open a ticket and select **Full route**, then its active stage. Cards show the named owner, responsible role and stage state.
2. Under **What you can do now**, use the operation appropriate to your current authority:

| Button | Result |
| --- | --- |
| Start working on this ticket | Claims offered work for yourself. |
| Take responsibility for this ticket | Uses the published intervention policy to replace the current owner; requires a reason. |
| Resolve issue | Records the repair result and follows the resolution path. |
| Escalate to Principal IT officer / Principal help desk | Sends unresolved work to that team with your investigation findings. |
| Route to specialist | Help desk routes using the captured issue category. |
| Send to Systems Engineer / Systems Analyst / Hardware Specialist / Database Specialist | Help desk deliberately chooses an approved destination for an unmatched issue. |
| Return my task to the team | Releases ownership so another eligible person can claim the same task. |

- Every change uses the existing backend authorization, ownership, version, reason and audit checks. A stale screen or revoked posting cannot authorize an operation.
- **View …** under **Possible next steps** only highlights that stage and its arrows. It never claims, redirects, completes or escalates a ticket.
- Future and historical stages explain why work cannot be performed there. A requester or executive viewer sees no repair buttons unless independently eligible.
- Manual dispatch has no **Resolve issue** action or usable default closure path. Select a specialist instead.

## Run a complete Hardware Specialist test

1. Sign in as `registry.harare`. Open **Test scenarios**, search **Workstation screen remains blank**, then **Steps and examples**.
2. Choose **Create fresh request**. Keep **Hardware Specialist** as the issue category, supply a new asset reference, confirm the Harare posting and submit. Keep the ticket reference.
3. Sign out and sign in as the named station owner: normally `it.officer.mag_harare` or `ict.harare`. Open **My actions**, search the reference and open it. Station work is already assigned; use **Escalate to Principal IT officer - province** and explain the investigation.
4. Sign in as `it.principal.harare`. Open the reference, **Start working on this ticket**, then **Escalate to Principal help desk**, recording why provincial repair was insufficient.
5. Sign in as `it.helpdesk`. Start work, then **Route to specialist**. Expect an offered Hardware Specialist task. Other specialist stages stay **Not reached**.
6. Sign in as `it.hardware_specialist`. Start work, **Resolve issue** and record the repair and verification. Expect **Closed**, named ownership and the escalation/repair history.
7. Sign in as `secretary` or `deputy.secretary`. Find the reference, inspect the journey and analytics, and add a directed comment after closure. Repair actions remain unavailable to oversight alone.
8. Repeat with **Create fresh request**; never reset or overwrite the completed ticket. A request from another station uses that station's officer and province's principal instead of the Harare logins.

Passwords are not shown in the guide. Initial passwords are private in `secrets/offline/jsc_passwords.json` and `secrets/offline/it_passwords.json`, or the matching `development` directory. Change is required at first sign-in. An initial-password file does not contain a replacement password chosen later; setup never resets one.

## Available cases

| Scenario | Expected route or result |
| --- | --- |
| Computer will not switch on | Station officer resolves directly. |
| Computer repeatedly shuts down | Station escalates; origin-province principal resolves. |
| Court network service unavailable | Station → province → help desk → Systems Engineer. |
| Server operating system service failure | Same escalation chain, Systems Engineer category. |
| Staff application sign-in failure | Same escalation chain, Systems Analyst category. |
| Workstation screen remains blank | Same escalation chain, Hardware Specialist category. |
| Court application cannot reach its database | Same escalation chain, Database Specialist category. |
| Computer fault needs specialist assessment | Other category → help-desk manual dispatch → chosen specialist; no dispatch closure. |
| Urgent computer fault needs senior intervention | Eligible senior takes over the active task; former owner cannot complete stale work. |
| Review a completed workstation restoration | Secretary comments during work and after station resolution; no repair claim. |
| Registry printer cannot print | ICT equipment service; `officer.ict` claims and completes. |
| Confirm annual leave balance | Human resources service; `officer.hr`. |
| Check approved travel reimbursement | Finance service; `officer.finance`. |
| Request replacement registry equipment | Procurement service; `officer.procurement`. |
| Repair a courtroom lighting fault | Facilities service; `officer.administration`. |
| Review an administrative service agreement | Legal service; `officer.legal`. |
| Request application training | Training service; `officer.training`. |
| Clarify sheriff service administration | Sheriff service; `officer.sheriff`. |
| Request court access support | Security service; `officer.security`. |

- The other nine services use their own published departmental workflows, rather than the IT escalation chain. Their dialogs provide the applicable steps and service-reference field.
- Search and service filters load at most ten scenarios initially. Use **Load 10 more scenarios** for the rest.
- To recreate manually, choose **New ticket**, select the category shown by the scenario, fill its subject/details and category fields, select your own posting and submit. The IT issue category determines specialist routing. Normal submission limits, including ten requests per requester per hour, still apply.

## Provision missing local records

For a new local installation, run the scripts in this order. Existing JSC/IT installations only need the final learning step after installing the updated images.

```powershell
./scripts/run-environment.ps1 -Environment development -Build
./scripts/setup-jsc-samples.ps1 -Environment development
./scripts/setup-it-workflow.ps1 -Environment development
./scripts/setup-learning-samples.ps1 -Environment development

# Offline uses the images already built above.
./scripts/run-environment.ps1 -Environment offline
./scripts/setup-jsc-samples.ps1 -Environment offline
./scripts/setup-it-workflow.ps1 -Environment offline
./scripts/setup-learning-samples.ps1 -Environment offline
```

- JSC setup installs 37 requests; IT setup adds nine worked checkpoints across its route; learning setup adds 19 fresh starting requests, for **65 installed requests** before user-created additions.
- The installer submits through normal intake and automatic assignment. It distributes requests among current local registry postings within submission limits. Inspect an example's origin and named owner before switching roles.
- Worked checkpoints can be opened from a scenario when your account can read them. Fresh installed examples begin at their normal first stage; they do not skip work.
- Re-running learning setup retains all 19 original references and progress. It creates only missing scenarios and preserves passwords and existing requests. Use the UI for additional independent copies.
- The setup script accepts only `offline` or `development`; backend checks reject production. These are representative local operating records, not an approved staff import or external integration.
