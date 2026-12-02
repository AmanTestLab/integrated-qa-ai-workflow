# Jira SB-7 - Ticket context

- Source: https://amantestlab16.atlassian.net/browse/SB-7
- Type / status / priority / labels / components: Story / To Do / Medium / none / none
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

- The memo is optional. The ticket does not say whether the other fields are required.
- A future payment date queues the payment for that date.
- No limits, fees, minimum or maximum amounts, date range, biller list, or balance check are specified.

## Roles and permitted actions

- A standard user can pay a bill: choose the source account, search and select a biller, enter amount and date, add an optional memo, and click Review Payment.

## Messages named in the ticket

- None. Control names used: "From Account" (dropdown), "Biller" (field), "Review Payment" (button).

## Comments (author, date, text)

- None.

## Linked Confluence content

- None.

## Linked issues and attachments

- Linked issues: none.
- Attachments: none.

## Open questions and conflicts

- What does the review step show, and is there a confirm step after it? The ticket stops at Review Payment.
- What is the validation for amount (zero, negative, above balance, decimals) and for date (past dates)? No messages are named.
- Is any field other than memo required, and what happens when a required field is empty?
- How is a queued (future-dated) payment shown to the user, and is the balance debited on the scheduled date or at submit?
- Does biller search match by name, partial text, or category? Is there a no-match state?
