# Jira SB-9 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-9
- Type / status / priority / labels / components: Story / To Do / Medium / none / none
- Reporter: Varsha. Assignee: unassigned. Created: 2026-12-03 17:39 IST. Updated: 2026-12-03 17:39 IST.
- Fetched: 2026-12-03 20:09 IST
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

- Money is sent from one of the user's own accounts to an external payee (not a transfer between the user's own accounts).
- Required inputs: From Account, Payee, Amount. Note is optional.
- Amount field shows a `$` prefix and a `0.00` placeholder.
- Payees come from a saved list, each shown with name and bank. A "+ Add" control exists next to Payee.
- From Account options show balances; named examples: Everyday Checking, High-Yield Savings.
- Flow is two-step: Review & Send opens a review of the details, then a final confirm.
- Sending the full available balance must either succeed consistently (balance and transactions updated) or be blocked with a clear message.
- No limits, fees, minimum or maximum amounts, or decimal rules are stated.

## Roles and permitted actions

- Standard user: select a From Account, select a saved Payee, enter Amount and optional Note, Review & Send, confirm, Cancel. "+ Add" payee is shown but its behavior is not specified.
- No other roles are named.

## Messages named in the ticket

- `Please select an account.` (Review & Send with no From Account, AC 5)
- Missing Payee message: not given; "exact message to confirm in the app" (AC 6).
- Full-balance block message, if the app blocks: not given (AC 7).

## Comments (author, date, text)

None (0 comments).

## Linked Confluence content (per page: title, key points, quoted rules)

None.

## Linked issues and attachments

- Linked issues: none
- Attachments: none

## Open questions and conflicts

1. AC 6: the exact validation message for a missing Payee is not specified; to be observed in the app.
2. AC 7: the expected outcome for sending the full available balance is open (success or block). The product owner should decide which is correct; the test needs one expected result.
3. AC 4: the fields shown on the review step and the confirm control's label are not specified. What happens after final confirm (success message, balance change, transaction entry, redirect) is not stated.
4. Amount validation is not defined: zero, negative, non-numeric, more than two decimals, and amount greater than the balance.
5. Note: maximum length and allowed characters are not stated.
6. "+ Add" payee: in scope for this story or not? Its form and validation are not described.
7. Cancel: where it leads and whether entered values are cleared are not stated.
8. Error message order when several required fields are empty is not stated.
9. Where Send Money is reached in the app (route, navigation entry) is not stated.
