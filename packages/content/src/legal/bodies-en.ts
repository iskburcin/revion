/**
 * English bodies of the corporate and legal pages (Z7, ADR-0024): SHORT SUMMARIES only.
 * TODO(abi Z-S9): decide whether the English site goes live. If it does, the full English
 * text is translated from the lawyer-approved Turkish text; until then each page says the
 * Turkish text prevails. Same syntax as bodies-tr.ts.
 */
import type { LegalPageSlug } from '@zarf/schemas';

const prevails = `<!-- TODO(abi) N63 -->
*This is a short English summary. The full text is available in Turkish (use the language switcher), and the Turkish text prevails.*`;

export const legalBodiesEn: Record<LegalPageSlug, string> = {
  hakkimizda: `**ZARF Akustik**: *Mechanical and Building Acoustics | Sound and Vibration Isolation Design and Installation*

ZARF Akustik designs and installs solutions for airborne sound, impact sound and structural vibration problems in homes, commercial spaces, building services and industrial facilities. We start by understanding where the sound or vibration comes from and how it travels, then design, specify and install a system that fits the building.

Where needed, we work with accredited measurement bodies and specialist partners. Our own checks and site observations do not replace an accredited measurement report.

## Service area
Based in Karacabey / Bursa. Site surveys and installation in Bursa and the Marmara region; we can also take on large industrial projects across Türkiye.

## Our approach
We do not promise results; we set targets and discuss the building's conditions and limits from the start.

${prevails}`,

  iletisim: `Tell us briefly about your project or the noise or vibration problem; we will agree on a sensible first step together.

## Preliminary assessment
The online form takes three short steps. A preliminary assessment is for information only: it is not a diagnosis, a quotation or a performance commitment.

## Service area
Based in Karacabey / Bursa; site work in Bursa and the Marmara region, and we can also take on large industrial projects across Türkiye.

## Map and privacy
The Google map loads only when you press "Show map"; Google may then set its own cookies. WhatsApp is optional: messages go through WhatsApp (Meta). See the [KVKK notice](/kvkk/), the [privacy policy](/gizlilik/) and the [cookie policy](/cerez-politikasi/).

${prevails}`,

  'hizmet-ve-odeme-sureci': `We do not publish fixed per-square-metre prices: every building is different, so we send a written quotation after we understand the job.

## Steps
1. Preliminary assessment and, if needed, a site survey. Survey and travel terms are shared in writing beforehand.
2. Written quotation: scope, total price including taxes, payment plan, timing and assumptions.
3. Consumers receive the pre-contract information form and the distance service contract before they confirm.
4. Payment by bank transfer or by a personal "Linkle Ödeme" payment link that opens the licensed payment institution's own page.
5. Installation, joint inspection and handover.

**Your card details are never entered on this site and are not seen or stored by ZARF Akustik.** We send payment links only through our known channels, and we never ask for card details by phone, e-mail or WhatsApp. If in doubt, call us before paying.

<!-- if:installments -->
Single or instalment payments may be available; terms depend on the payment institution and your bank and are shown on the payment page.
<!-- /if:installments -->

<!-- if:paymentBadges -->
Card payments are taken on the payment institution's SSL-encrypted page. Accepted cards: Visa, Mastercard, Troy. <!-- TODO(abi) N64 -->
<!-- /if:paymentBadges -->

${prevails}`,

  'mesafeli-hizmet-sozlesmesi': `This contract covers sound and vibration isolation services agreed remotely on the basis of a written quotation. It sets out the parties, the service, the price (total including taxes), payment by bank transfer or payment link, performance, the parties' obligations, acoustic values as design targets, the consumer's right of withdrawal, defective service, force majeure, personal data and dispute resolution (consumer arbitration committees and consumer courts for consumers).

Card details are entered only on the payment institution's page; ZARF Akustik does not access or store them.

${prevails}`,

  'on-bilgilendirme-formu': `Before a contract is concluded, consumers receive this form with the provider's details ({{legalName}}, {{address}}, {{phone}}), the main features of the service, the total price including taxes, payment terms, performance details, the 14-day right of withdrawal and its exceptions, and complaint channels.

${prevails}`,

  'iptal-iade-cayma': `Terms differ for consumers and business customers. Your statutory rights are never limited by this page.

- **Consumers:** 14-day right of withdrawal without giving reasons; refunds within 14 days by the original payment method at no cost to you. Exceptions apply only to services started early with your explicit consent and to materials made to your specifications, after you have been informed.
- **Business customers:** cancellation terms are set in the quotation and the contract.

${prevails}`,

  kvkk: `This privacy notice is given under the Turkish Personal Data Protection Law (KVKK) art. 10. The data controller is {{legalName}}, {{address}}.

We process identity, contact, project, image and audio, transaction, payment status and security data to handle your request, prepare quotations, perform contracts, meet legal obligations and keep the site secure. **We do not process card details.** <!-- if:leadApi -->Form and customer records are stored on servers in Türkiye.<!-- /if:leadApi --><!-- if:deviceOnly -->In this version of the site, form answers stay on your own device and are not sent to our server.<!-- /if:deviceOnly --> The site is hosted on GitHub Pages (GitHub, Inc., USA), which may log visitor IP addresses. If you choose WhatsApp or load the map, data may be processed abroad by Meta or Google. You can exercise your rights under KVKK art. 11 by contacting us.

${prevails}`,

  gizlilik: `Browsing this site requires no personal data, and there are no ads, tracking pixels or third-party analytics. The site is hosted on GitHub Pages (GitHub, Inc., USA), which may keep technical access logs (IP address, time, page). <!-- if:leadApi -->Form submissions are stored on servers in Türkiye.<!-- /if:leadApi --><!-- if:deviceOnly -->In this version, form answers and files are not sent to our server; your request reaches us only if you send the summary on WhatsApp or call us.<!-- /if:deviceOnly --> Drafts of an unfinished form stay only in your browser for up to 30 days and can be deleted with "Delete my data from this device" on the [KVKK page](/kvkk/). Payments are made on the licensed payment institution's own page; we never see your card details, and we never ask for them by phone, e-mail or WhatsApp.

${prevails}`,

  'cerez-politikasi': `The site sets no cookies and does no advertising or tracking. It keeps only what it needs to work: your draft-saving and light/dark preferences (localStorage), unfinished form drafts for up to 30 days (IndexedDB) and an offline cache of site files. External content such as Google Maps loads only when you choose to load it.

${prevails}`,
};
