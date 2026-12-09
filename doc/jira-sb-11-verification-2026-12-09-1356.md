# Jira SB-11 - Verification Report
- Generated: 2026-12-09 13:56 (+05:30)
- Scenarios file: doc/jira-sb-11-test-scenarios.md
- Browser: Playwright CLI from the saved seed session (.auth/standard.json), signed in as `standard_user`. No fallback needed.
- Result: confirmed 1, corrected 0, defect candidates 0, re-layer 0, not observable 0, skipped 0

## Proposed changes
| ID | Before | Outcome | Proposed status | Proposed expected result |
|---|---|---|---|---|
| SB-11-TXN-005 | Verify | Confirmed | Ready | From page 2 (after Next), click the Category header. The URL stays `/bank/transactions`. Page 1 is shown: info text "Showing 1–10 of 18", page button "1" has `aria-current="page"`. The Category header has `aria-sort="descending"`. The first rows are "Utilities" (Jun 20, 2026), "Utilities" (Jun 12, 2026), "Transport" (Jun 18, 2026). The Date header has `aria-sort="none"`. No console warnings or errors. |

Scope of the change: only TXN-005's Status and Expected result cells, after approval. The other four scenarios are already Ready from the app mapping and are not changed.

## Evidence
### SB-11-TXN-005
- Steps run: open, load the standard session, goto `/bank/transactions`; click Next (page 2 shown); click the Category header (`all-txn-sort-category-header`); read the table state.
- Before the click (page 2): info text "Showing 11–18 of 18"; page button "2" active; 8 rows.
- After the click: info text "Showing 1–10 of 18"; page button "1" active; Category `aria-sort="descending"`; Date `aria-sort="none"`; first rows "Utilities Jun 20, 2026", "Utilities Jun 12, 2026", "Transport Jun 18, 2026".
- Observed text: "Showing 1–10 of 18" at the pagination controls; "Category" header `aria-sort="descending"`.
- URL: `/bank/transactions` (unchanged).
- Network: `GET /api/auth/get-session` 200 on page load only; the sort and page change made no request.
- Console: none (`console warning`: 0 messages).

## Notes for the product owner
- The app returns to page 1 on a sort click from page 2. The ticket does not require this, so the behavior is recorded as observed. Question 5 in the scenarios file stays open: the product owner should confirm that this is the intended behavior.
- The first click on Category sorts descending. This matches the app mapping and open question 6; it is not a conflict with the ticket.

## Skipped
| ID | Reason |
|---|---|
| none | |
