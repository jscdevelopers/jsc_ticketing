# Page URLs and analytics

## Return to the same page

- Navigation writes a real path to the address bar. Refresh and browser Back/Forward restore that page and supported filters. Copy a ticket URL to open that reference directly after signing in with an authorized account.
- Example offline routes: `/overview`, `/tickets`, `/tickets/<ticket UUID>`, `/my-actions`, `/work-queues`, `/sla`, `/shared`, `/test-scenarios`, `/workflows`, `/analytics`, `/reports`, `/administration/users`, `/notifications` and `/preferences`.
- Development uses port 8180; offline uses port 8187. The root `/` opens Overview. Existing web hosting serves the app for these paths; `/api/` keeps its own backend routing.
- Searches and ticket status/scope filters are query parameters. Analytics retains status, priority, province, department, station and requester/current-owner filters. Overview retains its geographic/personal scope, and the scenario guide retains its search and service family.
- Example: `http://localhost:8187/analytics?province_id=<province UUID>&department_id=<department UUID>&requester_id=<user UUID>`. Select filters in the application to generate their actual URLs; placeholder text is not a valid UUID.
- The current bearer session is kept in the tab's session storage and revalidated against `/me` on refresh. Passwords and verification codes are not stored. Logout revokes the session and clears its stored token; expired/revoked sessions return to sign-in while retaining the requested URL.
- A URL never supplies authority. Ticket detail/summary, sensitive clearance, staff choices, exports, management and analytics still use current backend grants. A copied private URL remains unavailable to an unauthorized account. Unknown paths display Page unavailable.
- Unfinished forms still use their existing saved drafts, including selected attachment files. Refresh returns to the underlying page; reopen the form to continue its draft. Pagination starts with ten rows again rather than downloading the complete directory.

## Chart styles

| Style | Useful comparison |
| --- | --- |
| Horizontal bars | Ranked workload and long staff/department labels. |
| Column bars | Side-by-side group or period totals. |
| Line | Direction and change across ordered periods. |
| Area | Trend magnitude across ordered periods. |
| Pie | Relative shares of shown counts. |
| Doughnut | Relative shares with the shown total in the center. |
| Radar | The relative profile across several groups. |
| Polar area | Equal group angles; area reflects relative values. |

- Use each chart's **Chart type** selector. Choices are saved per account/chart in this browser. Default views use chronological line/area trends, workload bars and pie/doughnut distributions.
- **View exact values** exposes the source groups and values in a table. Charts have visible legends, numeric values, tooltips and keyboard-accessible status/priority drill-downs. Their layout adapts to narrow screens without a scrolling canvas.
- Proportions use the groups shown in that chart. Top-ten graphs may omit other groups; their proportions are not presented as shares of the entire organization. Hours/averages exclude share-oriented pie, doughnut and polar styles.
- Monthly series include all twelve UTC months and weekly series all four UTC weeks; periods without matching stored requests have zero counts. These are stored-system totals, not a reconstruction of activity outside the application.

## Personal and organizational filters

1. Open **Analytics** with an account holding current analytics and read grants.
2. Select status/priority or expand **Filter by department, province or station**. Search before loading additional scope choices.
3. Expand **Filter by staff member**. Choose **Requested by** or **Currently owned by**, search the authorized staff choices and select a person. Staff choices are paginated at ten initial records and do not expose an unrestricted directory.
4. **My requests** filters to the signed-in requester; **My current assignments** selects their currently owned work. These views remain bounded by analytics/read authority. A normal requester role does not silently gain leadership analytics.
5. Remove a filter chip or use **Reset filters**. Combined staff/geographic filters can correctly return no matching work. Refresh restores the selected names and scopes from the URL.

The 24 measures are ticket status, priority, responsible departments, origin stations, origin provinces, service categories, backlog age, resolution outcomes, current SLA exposure, escalation incidence, senior interventions, reopened work, monthly arrivals, average completion hours by category, current primary owner, current primary stage, monthly closures, weekly arrivals, requests by staff member, final completing officer, provincial open work, overdue tickets by department, average completion hours by province and average completion hours by department.

- Current-owner filtering includes active work owned by that person in any parallel branch and counts each matching ticket once. The primary owner/stage charts retain their distinct earliest-active-task definition.
- Final completing officer uses the last completed human task in the current run of a closed ticket; it is not a count of every contributor. Completion averages use calendar hours for the current completed run.
- Province means captured origin province; department means responsible service department. Read scope, analytics scope and sensitive clearance are applied together for every measure and staff-choice search.
