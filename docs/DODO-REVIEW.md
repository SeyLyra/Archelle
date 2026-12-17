# Getting approved by Dodo Payments 🦤

Dodo checks your website before it lets you take payments. This list follows Dodo's own rules
(docs.dodopayments.com → Account Verification and Merchant Acceptance Policy, read on 17 December 2026).
No payment code is needed for the review: they look at the website and your details.

## 1. What the website already has ✅

| Dodo asks for | Where it is on Archelle |
|---|---|
| What you sell and how customers get it | Home page, **/pricing** ("How it works", "Good to know") and the sample report |
| Pricing, with the billing interval | **/pricing**: both plans in US dollars, "one-time payment, no subscription" |
| Terms of Service | **/terms** (with "Who we are", "Buying a report", "Law") |
| Privacy Policy | **/privacy** (with "No facial recognition" and "Payments") |
| Refund and cancellation policy | **/refunds** |
| A monitored contact address | **/contact** and every policy page |
| Policies linked from one place | The footer on every page: Pricing, Contact, Privacy, Terms, Refunds |
| HTTPS | Caddy gives you HTTPS automatically |
| Open without an account | Everything above is public. No login needed |
| No "coming soon" | The "Early preview" labels are gone. Testers with your preview link see "Test link: no payment is taken" |

## 2. What you need to do before applying 📝

1. **Fill these in on the server's `.env`**, then redeploy:
   - `CONTACT_EMAIL`: an address you really read (for example hello@archelle.beauty).
   - `BUSINESS_NAME`: exactly the name on your Dodo account: your registered business, or your full legal name.
   - `BUSINESS_ADDRESS`: at least city and country, the same as on your Dodo account.
   - `BUSINESS_COUNTRY`: for example `Indonesia`.
   - `PAYMENT_PARTNER`: `Dodo Payments`.

   Then open **admin → Settings → Setup check**: every line should be green.
2. **Make sure the site is live** at https://www.archelle.beauty. Dodo can't approve a site it can't open.
3. **Check the prices**. The prices in Dodo must match the prices on /pricing exactly, sale prices included.
   A mismatch is a common reason for a failed review.

## 3. How to fill in Dodo's form ✍️

- **Website:** `https://www.archelle.beauty` (add only this one; the admin address isn't a shop).
- **Brand name:** `Archelle` (it appears on the checkout and receipts).
- **What do you sell / one-sentence description:**
  "Archelle sells instant digital beauty reports: a personalised PDF and web report with colour palette,
  makeup looks and shopping shade list, generated automatically from the customer's own selfies."
- **Category:** Digital goods / SaaS & AI product (not a "service").
- **Delivery:** Instant access in the browser, plus an email link.
- **Automation:** Fully automated (no human makes the report).
- **Account type:** Individual, unless you have a registered company.

Words to **avoid** in the form and on the site: "consultation", "coaching", "personal stylist service",
"diagnosis", "skin treatment", "facial recognition", and promises like "guaranteed". Dodo does not accept
consulting, health diagnostics or misleading claims.

## 4. If they ask to try it 🔑

The site is invite-only until payments exist (this protects your OpenRouter credit). If the reviewer
wants to make a report, give them your preview link in the notes:
`https://www.archelle.beauty/?preview=YOUR_PREVIEW_CODE`. Change the code afterwards if you like.

## 5. After approval

Tell Claude "Dodo approved, build the payment". The payment code will then unlock reports only after a
real payment, and you can remove the preview code.

Your appeal is one-time only, so it's worth getting everything above right before you apply. 🍀
