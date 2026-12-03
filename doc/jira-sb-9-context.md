# Jira SB-9 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-9
- Type / status / priority / labels / components: Story / To Do / Medium / none / none
- Reporter: Varsha. Assignee: unassigned.
- Created: 2026-12-03 17:39 (+0530). Updated: 2026-12-03 21:54 (+0530).
- Fetched: 2026-12-03
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Send Money

## Description (as written)

> As a standard user, I want to send money from one of my accounts to an external payee, with an amount and optional note, so that I can pay people outside the bank without using Transfer between my own accounts.

## Acceptance criteria

Quoted exactly from the ticket:

1. User sees Send Money / Pay someone externally and the form: From Account, Payee (+ Add), Amount (`$`, `0.00`), Note (optional), Review & Send, Cancel.
2. User can select a From Account (e.g. Everyday Checking, High-Yield Savings with balances).
3. User can select a Payee from the saved list (name and bank).
4. With valid account, payee, and amount (and optional note), Review & Send opens a review showing those details before final confirm.
5. Review & Send with no From Account shows Please select an account. and does not proceed.
6. With account and amount but no Payee, validation blocks the send (exact message to confirm in the app).
7. Amount equal to full available balance: either consistent success (balance and transactions updated) or a clear block message.

## Business rules and values

- Send Money pays an external payee; it is distinct from Transfer (between the user's own accounts).
- Form fields: From Account (required), Payee (required, chosen from a saved list, with a "+ Add" control), Amount (required, `$` prefix, `0.00` placeholder), Note (optional).
- From Account options list account name with balance; examples named: Everyday Checking, High-Yield Savings. Balances are not stated in the ticket.
- Payee options show name and bank.
- Review & Send opens a review step that shows the entered details before a final confirm. The confirm action's label is not named.
- Full-balance amount (AC7): the ticket accepts either outcome (success with balance and transactions updated, or a clear block message), but the result must be consistent.
- No limits, fees, minimum or maximum amounts are stated.

## Roles and permitted actions

- Standard user (`standard_user`): views the Send Money page, selects From Account and Payee, enters Amount and Note, opens the review, confirms or cancels.
- No other roles are mentioned.

## Messages named in the ticket

- Page heading / subtitle: "Send Money" / "Pay someone externally"
- Buttons: "Review & Send", "Cancel", "+ Add"
- Validation: "Please select an account." (no From Account)
- Missing Payee message: not named; "exact message to confirm in the app" (AC6).

## Comments (author, date, text)

None. The ticket has 0 comments.

## Linked Confluence content (per page: title, key points, quoted rules)

None. No Confluence links in the description or comments.

## Linked issues and attachments

- Linked issues: none
- Attachments: none

## Open questions and conflicts

1. AC6: the exact validation message for a missing Payee is not specified; it must be observed in the app.
2. AC7: the expected outcome for a full-balance amount is not decided (success or block). The product owner should pick one so the test can assert a single expected result.
3. AC4: the label of the final confirm action and the exact fields shown on the review step are not named.
4. Not covered: Cancel behavior (on the form and on the review step), Amount validation (empty, zero, negative, non-numeric, more than two decimals, above balance), Note length limit, and what "+ Add" does (in or out of scope).
5. Not covered: confirmation message after a successful send, and how the transaction appears in the transaction list (description, payee, sign).
6. Navigation entry point and route of the Send Money page are not stated.
