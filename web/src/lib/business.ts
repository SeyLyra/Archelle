import "server-only";

// Who sells Archelle, for the Contact, Terms and Pricing pages. Payment providers check that the site
// names the business behind it. Set these in the server's .env (never your private details in code).
export type Business = {
  /** The legal name of the seller: your registered business, or your full name as a sole trader. */
  name: string | null;
  /** Business address or at least city and country, as on your payment provider account. */
  address: string | null;
  /** The country whose law the Terms follow. */
  country: string | null;
  /** The company that takes the payment as merchant of record (e.g. "Dodo Payments"). */
  paymentPartner: string | null;
};

const read = (v: string | undefined) => v?.trim() || null;

export function getBusiness(): Business {
  return {
    name: read(process.env.BUSINESS_NAME),
    address: read(process.env.BUSINESS_ADDRESS)?.replace(/\\n/g, "\n") ?? null,
    country: read(process.env.BUSINESS_COUNTRY),
    paymentPartner: read(process.env.PAYMENT_PARTNER),
  };
}
