# Contextual help

- Click an **ⓘ** beside a page title, section heading or form label to open its explanation in the right-hand help panel. Existing information icons open the same panel.
- The top-bar **Help** button opens the current page guide directly. Sign-in has its own help entry below the form.
- The guide includes field purposes, required values and visible validation bounds, actions and consequences, lifecycle states, permission boundaries, loading/empty states and pagination. Category-defined fields receive schema-oriented guidance without reading their entered values.
- **Find in this page guide** filters the current guide. **Help contents** jumps to a section; **Show all sections** clears a search with no matches.
- All operational pages, ticket detail/summary, all administration record types, ticket/report/sharing forms, all seven workflow steps and all 24 analytics measures have contextual guidance.
- Desktop help has its own scrolling region beside the working area. On narrow screens it fills the viewport. The panel remains usable above ticket, record, sharing and workflow dialogs, including help in read-only workflow fieldsets.
- **Escape** or **Close help** closes only Help and restores focus to its trigger (or the page Help control when the original trigger is gone). Mobile keyboard focus stays within the visible panel. Opening/closing help does not submit a form or discard its draft.
- An open guide follows page, record-type and workflow-step changes. Signing out closes the panel. Help content is bundled with the application and works offline without an external service.
- **Preferences → Show contextual help icons** controls inline icons and is enabled by default. Save the preference to retain it in this browser. The top-bar Help control remains available when inline icons are hidden.

Content is maintained in `frontend/src/help-content.ts`. Panel behavior and automatic heading/label helpers are in `frontend/src/help.ts`; the existing label directive wires field explanations without changing accessible field names or label associations. Help describes current controls and grants no authority.

The local **Test scenarios** guide explains the IT structure, role switching, authorized worked examples, fresh request drafts, repeating tests and the difference between work actions and route previews. See [testing scenarios](testing_scenarios.md).

The Files and Documents and photos guides explain multiple selection, classifications, camera permission/capture/retake, device capture, local file drafts, pending-upload retry and scan/download states. See [attachments](attachments.md).

Page URLs preserve page/filter state across refresh. Analytics help includes eight chart styles, exact-value tables, staff filters, displayed-group proportions and complete UTC period windows. See [navigation and analytics](navigation_analytics.md).
