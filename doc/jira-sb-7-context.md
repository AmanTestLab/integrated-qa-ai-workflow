# Jira SB-7 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-7
- Type: Story / Status: To Do / Priority: Medium / Labels: none / Components: none
- Reporter: Aman Kumar. Assignee: unassigned.
- Created: 2026-12-02 19:02 (+0530). Updated: 2026-12-02 19:02 (+0530)
- Fetched: 2026-12-02
- Confluence pages followed: none
- Confluence pages not readable: none

## Summary

Submit a Bill Payment

## Description (as written)

As a standard user, I want to pay a bill using my selected bank account by choosing a biller, entering the payment amount and date, so that I can pay my utility bills and services.

## Acceptance criteria

1. User should be able to select a source account from the From Account dropdown.
2. User should be able to search and select a biller from the Biller field.
3. User should be able to enter the payment amount.
4. User should be able to select a payment date.
5. User should be able to enter an optional memo.
6. User should be able to click Review Payment to proceed with payment review.
7. If a future payment date is selected, the payment should be queued for the scheduled date.

## Business rules and values

- Memo is optional (criterion 5). All other fields are implied required, but the ticket does not say so.
- A future payment date queues the payment for that date (criterion 7).
- No limits, fees, minimum or maximum amounts, or date ranges are named.

## Roles and permitted actions

- Standard user: selects From Account, searches and selects a biller, enters amount, date and optional memo, clicks Review Payment.

## Messages named in the ticket

None.

## Comments (author, date, text)

No comments (0 read).

## Linked Confluence content

None.

## Linked issues and attachments

- Linked issues: none
- Attachments: none

## Open questions and conflicts

- Validation is not specified: empty required fields, zero or negative amount, amount above the account balance, past date, invalid date.
- Amount limits and decimal precision are not stated.
- "Review Payment" leads to a review step. What it shows, and whether a confirm step follows, is not stated. Submitting is in the title but no criterion covers confirming the payment.
- "Queued for the scheduled date": where is it shown, and is the balance debited now or on the date? Can it be cancelled?
- Is the default payment date today? Is today's date treated as immediate?
- Biller search: matching rule (prefix, substring, case), and the empty-result behavior.
- Source account list: are accounts of every type and with zero balance included?
- Memo: maximum length and allowed characters.
