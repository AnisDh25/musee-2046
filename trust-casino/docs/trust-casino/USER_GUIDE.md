# Trust Casino user guide

## Status

The Casino application UI is not present in this workspace, so no implemented lobby or investigation flow can be described as available. This guide records the intended user flow from the product requirements and must be checked against the finished application before release.

## Intended investigation flow

1. Enter the Casino Lobby using the existing application's authenticated session.
2. Choose a transaction already visible to the current user.
3. Start an investigation; the application records available evidence and its sources.
4. Optionally spin Risk Roulette. The backend selects an investigation category; the wheel animation only reveals that returned category.
5. Review available risk cards. UNKNOWN means evidence is missing; it does not mean LOW risk.
6. Ask the AI Dealer to explain existing evidence, missing evidence, or a possible next check.
7. Make the transaction decision through the application's existing approval and governance workflow.
8. Receive virtual Trust Chips only for validated, eligible actions. Chips have no monetary value and cannot be transferred or redeemed.
9. Review progress and achievements.

Roulette and the AI Dealer do not decide whether a transaction is safe or approve a financial action. Mandatory security checks remain in force.

