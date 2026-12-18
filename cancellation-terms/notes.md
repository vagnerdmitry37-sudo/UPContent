# Notes: cancellation terms, review of 2026-12-18

Not for publication. The texts (EN, CS, RU, full and short) are in [cancellation-terms.json](cancellation-terms.json). English is the master. This is an editorial review, not legal advice: a Czech lawyer must approve the terms before production.

## Critical assessment of the previous version

| Problem | Type | What was done |
|---|---|---|
| "1 day (24 hours)" and "3 days (72 hours)" gave two measures. "1 day before" can be read as the whole previous calendar day. | Language | Hours only, plus an example with a date and time |
| The short text did not mention no-shows, the case most likely to cause a dispute. | Language | Added |
| Russian headings left out the starting point ("за 24 часа и раньше"); Czech and English had it. | Language | All three now say "before departure" / "before the start" |
| "Our email about your booking" did not say which email. | Language | "Booking confirmation email" |
| "The time you send the message" left open which message counts. | Language | The cancellation takes effect when the email is sent, even if we read it later |
| "The cancellation terms above apply instead" could be read as replacing the customer's legal rights. | Legal, to verify | "You can still cancel under the terms above", and a direct statement that the terms do not limit other statutory rights |
| "Leisure services on an agreed date" was looser than the law, which speaks of a specific date or period. | Legal, to verify | "On a specific date" |

## Change log

- Each deadline is stated in hours and followed by an example: the fastest way to prevent disputes.
- Cancelling exactly 24 or 72 hours before is free: the example names the last moment.
- Late cancellation and no-show are in one section with one result: no refund.
- Both service types have the same six sections in the same order, in all languages.
- Repeated sentences about refunds were cut.
- No deadline, fee, exception or duty was changed or added.

## Short and full text

Keep them different. The short text answers only "until when is it free, and what happens after that". The full text adds how to cancel, refunds and legal rights. The short text should also be shown in the cart, next to the button that sends the booking; today it is only on the product page.

## Legal references checked

Read on kurzy.cz, in a version dated 1 January 2024. The text valid in 2026 was not checked.

- [§ 1840 h)](https://www.kurzy.cz/zakony/89-2012-obcansky-zakonik/paragraf-1840/): passenger transport is outside the distance-contract rules, including the 14-day withdrawal right, **except §§ 1817 and 1826a, which still apply**. The reference fits transfers.
- [§ 1837 j)](https://www.kurzy.cz/zakony/89-2012-obcansky-zakonik/paragraf-1837/): no withdrawal for accommodation, goods transport, vehicle rental, catering or leisure when the contract sets a specific date or period. The reference is plausible for excursions, but whether each excursion counts as leisure is a question of classification.
- [§ 1832](https://www.kurzy.cz/zakony/89-2012-obcansky-zakonik/paragraf-1832/): the 14-day refund deadline and the same payment method are the law's rules for statutory withdrawal. Here we use them as our own promise for every refund.
- [§ 1814](https://www.kurzy.cz/zakony/89-2012-obcansky-zakonik/paragraf-1814/): unfair terms include a disproportionate penalty (letter l).
- [C-96/21 CTS Eventim](https://www.bailii.org/eu/cases/EUECJ/2022/C9621.html): the EU Court on the leisure exception, for event tickets. It is not about excursions.

## To verify with a Czech lawyer

- A cancellation that takes effect on sending: what proves the time when an email arrives late or never arrives?

1. The current wording of §§ 1837 j) and 1840 h), and that they are the right references.
2. Are private and group excursions "leisure", passenger transport or a mix? What about an excursion that is mostly a drive? If the exception does not apply, the customer has the 14-day right, and it can be extended by a year when they were not told about it (§ 1829 (4)).
3. Can a product be a package (zájezd, § 2521 and the tourism act), for example with accommodation? Different cancellation rules would apply.
4. Is keeping 100% of the price after the deadline, or after a no-show, fair under § 1814, also when we resell the place or have no costs?
5. No-shows and late cancellations for reasons outside the customer's control (delayed flight, illness, closed border).
6. Does "full refund" if we cancel sufficiently leave open other claims, such as damages?
7. The website's order button and the information shown before ordering (§ 1826a). The button says "Send booking request"; is the contract concluded then, or when we confirm?
8. Is the information about the missing withdrawal right given early enough, and where must it appear?
9. For customers living in other countries: do their own consumer rules also apply?

## Recommended policy and process changes (not applied)

- **Booking confirmation email.** The API sends no booking emails today, only account emails. Until it does, someone must send each confirmation by hand, or the customer has nothing to reply to. Consider also publishing a contact address for cancellations.
- **Payment.** The site says "Nothing to pay now". The terms do not say whether a customer who has not paid yet owes the price after a late cancellation or no-show. Decide this, then add one sentence.
- **No-show cases.** The terms do not define a no-show. Decide, then add the wording: how long we wait for a late customer (also with a delayed flight), what happens when the customer and the driver cannot find each other, and whom the customer calls. If the driver was not at the agreed place, it is our failure, not a no-show.
- **Late cancellation.** Consider a partial refund, or a refund if the place is resold. It lowers the risk in point 4.
- **Acknowledgement.** Reply to every cancellation email, so both sides have proof of its time.
