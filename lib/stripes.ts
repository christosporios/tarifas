// The accounts at Stripe. What is sold now goes to the first. The second is where passes were sold before, by another seller: its payments are known only there, so whoever asks about one of them, or gives its money back, has to ask there. Nothing is sold into it any more.
// Which of the two a payment belongs to is written down nowhere: Stripe says so, because each account knows only its own.
import Stripe from 'stripe';
import { key } from './keys';

/** How both are asked. The tests put a network of their own here. */
export const BY: Stripe.StripeConfig = { timeout: 10_000, maxNetworkRetries: 1 };
const open = (secret: string) => new Stripe(secret, BY);
/** The one that sells. */
export const stripe = () => open(key('STRIPE_SECRET_KEY'));
/** Both, the one that sells first. Without the older key there is only that. */
export const stripes = () => [stripe(), ...(key('STRIPE_OLD_SECRET_KEY') ? [open(key('STRIPE_OLD_SECRET_KEY'))] : [])];

const none = (e: unknown) => e instanceof Stripe.errors.StripeInvalidRequestError && e.code === 'resource_missing';
type Sells = { checkout: { sessions: Pick<Stripe['checkout']['sessions'], 'retrieve'> } };
/** A payment by the id of its page, and the account that it was made in. Only a plain «there is none» leads on to the next account: when Stripe does not answer nobody knows, and it fails. In none of them: the same error as with one. */
export async function whose<T extends Sells = Stripe>(id: string, all: T[] = stripes() as unknown as T[]): Promise<{ at: T; session: Stripe.Checkout.Session }> {
  for (const [i, at] of all.entries()) try {
    return { at, session: await at.checkout.sessions.retrieve(id) };
  } catch (e) {
    if (!none(e) || i === all.length - 1) throw e;
  }
  throw new Error('no account at Stripe');
}

/** What Stripe tells us by itself, from whichever account: each signs with a secret of its own. text: exactly as it came. */
export function heard(text: string, signature: string): Stripe.Event {
  const secrets = [key('STRIPE_WEBHOOK_SECRET'), key('STRIPE_OLD_WEBHOOK_SECRET')].filter(Boolean);
  for (const [i, secret] of secrets.entries()) try {
    return Stripe.webhooks.constructEvent(text, signature, secret);
  } catch (e) {
    if (!(e instanceof Stripe.errors.StripeSignatureVerificationError) || i === secrets.length - 1) throw e;
  }
  throw new Error('no secret for what Stripe tells us');
}
