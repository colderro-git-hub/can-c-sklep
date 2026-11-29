// Maile HTML w stylu sklepu. Układ tabelowy i style w atrybutach - tak, żeby wyglądał dobrze
// w Gmailu, Outlooku i Apple Mail (programy pocztowe nie obsługują nowoczesnego CSS).
import type { Site } from './site-settings';
import { mailLogoUrl } from './mailbox';

// Kolory i krój jak na stronie (system Laluna, global.css). Poppins ładują Apple Mail, iOS i część
// programów; Gmail i Outlook pokażą Arial - dlatego wagi i odstępy dobrane tak, żeby oba wyglądały dobrze.
const INK = '#141C2B';          // --ink
const MUTED = '#545D6E';        // --muted
const LINE = '#DCE2EC';         // --line
const BG = '#E8EDF5';           // --band
const PRIMARY = '#4E5A7C';      // --primary (przyciski)
const ACCENT = '#169089';       // --accent (znaczniki, numery kroków)
const ACCENT_TEXT = '#107571';  // --accent-text (linki)
const TINT = '#D4EEEB';         // --accent-soft (wyróżnione pola)
const FONT = "Poppins, Arial, 'Helvetica Neue', Helvetica, sans-serif";

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export type MailLang = 'pl' | 'en';
const zlFmt = { pl: new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' }), en: new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'PLN', currencyDisplay: 'code' }) };
// Kwota w języku maila (aktualny język ustawiany na czas budowania wiadomości)
let CUR: MailLang = 'pl';
const zl = (g: number) => zlFmt[CUR].format(g / 100);
// Tekst w języku maila: tr('polski', 'English')
const tr = (pl: string, en: string) => (CUR === 'en' ? en : pl);

// ---------- Klocki ----------
export const h1 = (t: string) =>
  `<h1 style="margin:0 0 18px;font-family:${FONT};font-size:30px;line-height:1.2;font-weight:300;color:${INK};">${esc(t)}</h1>`;
export const p = (html: string, opts: { muted?: boolean; size?: number } = {}) =>
  `<p style="margin:0 0 14px;font-family:${FONT};font-size:${opts.size ?? 16}px;line-height:1.55;font-weight:300;color:${opts.muted ? MUTED : INK};">${html}</p>`;
export const button = (href: string, label: string) => `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 22px;"><tr>
    <td style="border-radius:16px;background:${PRIMARY};">
      <a href="${esc(href)}" style="display:inline-block;padding:16px 32px;font-family:${FONT};font-size:16px;font-weight:400;color:#FFFFFF;text-decoration:none;border-radius:16px;">${esc(label)}</a>
    </td></tr></table>`;
export const box = (html: string, tone: 'tint' | 'warn' | 'plain' = 'tint') => {
  const bg = tone === 'warn' ? '#F7EEDC' : tone === 'plain' ? BG : TINT;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr><td style="background:${bg};border-radius:16px;padding:18px 22px;font-family:${FONT};font-size:15px;line-height:1.55;font-weight:300;color:${INK};">${html}</td></tr></table>`;
};
export const codeBox = (code: string, caption: string) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;"><tr>
    <td align="center" style="border:2px dashed ${ACCENT};border-radius:16px;background:${TINT};padding:18px 16px;">
      <div style="font-family:'Courier New',Courier,monospace;font-size:26px;letter-spacing:3px;color:${INK};font-weight:bold;">${esc(code)}</div>
      <div style="font-family:${FONT};font-size:13px;color:${MUTED};margin-top:6px;">${esc(caption)}</div>
    </td></tr></table>`;
// Tabela pozycji: [opis, kwota]; wiersz z flagą strong = podsumowanie
export const rows = (items: { label: string; value: string; strong?: boolean; muted?: boolean }[]) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;border-top:1px solid ${LINE};">
    ${items.map((r) => `<tr>
      <td style="padding:12px 0;border-bottom:1px solid ${LINE};font-family:${FONT};font-size:${r.strong ? 18 : 15}px;color:${r.muted ? MUTED : INK};font-weight:${r.strong ? 500 : 300};">${esc(r.label)}</td>
      <td align="right" style="padding:12px 0 12px 12px;border-bottom:1px solid ${LINE};font-family:${FONT};font-size:${r.strong ? 18 : 15}px;color:${r.muted ? MUTED : INK};white-space:nowrap;font-weight:${r.strong ? 500 : 400};">${esc(r.value)}</td>
    </tr>`).join('')}
  </table>`;
export const kv = (pairs: [string, string][]) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
    ${pairs.map(([k, v]) => `<tr><td valign="top" style="padding:6px 16px 6px 0;font-family:${FONT};font-size:14px;font-weight:300;color:${MUTED};white-space:nowrap;width:1%;">${esc(k)}</td><td style="padding:6px 0;font-family:${FONT};font-size:15px;font-weight:300;color:${INK};">${v}</td></tr>`).join('')}
  </table>`;
export const steps = (items: string[]) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
    ${items.map((t, i) => `<tr><td valign="top" style="padding:0 12px 12px 0;width:28px;"><div style="width:26px;height:26px;border-radius:13px;background:${TINT};color:${ACCENT_TEXT};font-family:${FONT};font-size:13px;line-height:26px;text-align:center;">${i + 1}</div></td><td style="padding:3px 0 12px;font-family:${FONT};font-size:15px;line-height:1.5;font-weight:300;color:${INK};">${t}</td></tr>`).join('')}
  </table>`;

// ---------- Szkielet wiadomości ----------
export function layout(o: { site: Site; origin: string; preheader: string; body: string; unsubscribe?: string; reason?: string; lang?: MailLang }) {
  const s = o.site;
  const en = (o.lang ?? CUR) === 'en';
  const P = (pl: string, enPath: string) => `${esc(o.origin)}${en ? enPath : pl}`;
  // Logo z panelu - tylko PNG/JPG/GIF (SVG i WebP nie działają w Gmailu i Outlooku); inaczej logo tekstowe
  const logoUrl = mailLogoUrl(s as any);
  const logo = logoUrl
    ? `<img src="${esc(logoUrl)}" alt="Can-C" height="36" style="display:block;height:36px;width:auto;border:0;">`
    : `<span style="font-family:${FONT};font-size:28px;font-weight:400;color:${PRIMARY};letter-spacing:0.5px;">Can-C</span>`;
  return `<!doctype html>
<html lang="${en ? 'en' : 'pl'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>Can-C</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">
<style>a { color: ${ACCENT_TEXT}; } @media (max-width: 620px) { .px { padding-left: 22px !important; padding-right: 22px !important; } }</style></head>
<body style="margin:0;padding:0;background:${BG};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${BG};">${esc(o.preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BG};">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:24px;overflow:hidden;">
        <tr><td class="px" style="padding:28px 40px 22px;border-bottom:1px solid ${LINE};">
          <a href="${P('/', '/en/')}" style="text-decoration:none;">${logo}</a>
        </td></tr>
        <tr><td class="px" style="padding:36px 40px 12px;">${o.body}</td></tr>
        <tr><td class="px" style="padding:0 40px 32px;">
          ${p(en ? `Questions? Reply to this message or write to <a href="mailto:${esc(s.email)}" style="color:${ACCENT_TEXT};">${esc(s.email)}</a>.` : `Pytania? Odpisz na tę wiadomość albo napisz na <a href="mailto:${esc(s.email)}" style="color:${ACCENT_TEXT};">${esc(s.email)}</a>.`, { muted: true, size: 14 })}
          ${p(en ? 'The Can-C team' : 'Zespół Can-C', { size: 15 })}
        </td></tr>
        <tr><td class="px" style="background:${BG};padding:22px 40px;">
          <p style="margin:0 0 8px;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};">
            <a href="${P('/konto/', '/en/account/')}" style="color:${MUTED};">${en ? 'My account' : 'Moje konto'}</a> &nbsp;·&nbsp;
            <a href="${P('/kontakt/', '/en/contact/')}" style="color:${MUTED};">${en ? 'Contact' : 'Kontakt'}</a> &nbsp;·&nbsp;
            <a href="${P('/odstapienie-od-umowy/', '/en/withdrawal/')}" style="color:${MUTED};">${en ? 'Returns' : 'Zwroty'}</a> &nbsp;·&nbsp;
            <a href="${P('/regulamin/', '/en/terms/')}" style="color:${MUTED};">${en ? 'Terms' : 'Regulamin'}</a>
          </p>
          <p style="margin:0;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};">
            ${esc(s.company)}, ${esc(s.address)} · ${en ? 'Tax ID' : 'NIP'} ${esc(s.nip)}<br>
            ${o.reason ? `${esc(o.reason)}<br>` : ''}
            ${o.unsubscribe ? `<a href="${esc(o.unsubscribe)}" style="color:${MUTED};">${en ? 'Unsubscribe from these messages' : 'Wypisz się z tych wiadomości'}</a>` : ''}
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

// ---------- Wiadomości ----------
type Base = { site: Site; origin: string; lang?: MailLang };
// Ustawia język maila na czas budowania treści (kwoty, teksty, linki w stopce)
const withLang = <T extends Base>(o: T, build: () => string) => { const prev = CUR; CUR = o.lang === 'en' ? 'en' : 'pl'; try { return build(); } finally { CUR = prev; } };
const acc = (o: Base) => `${o.origin}${o.lang === 'en' ? '/en/account/' : '/konto/'}`;
type Line = { name: string; qty: number; total: number };

export function orderConfirmationHtml(o: Base & {
  number: number; total: number; items: Line[]; delivery: string; invoice: boolean; pointName?: string;
}) {
  return withLang(o, () => {
    const sum = o.items.reduce((s, i) => s + i.total, 0);
    const codeDiscount = Math.max(0, sum - o.total);
    return layout({
      ...o, preheader: tr(`Zamówienie nr ${o.number} jest opłacone. Wysyłamy ${o.site.shippingTime}.`, `Order no. ${o.number} is paid. We dispatch ${o.site.shippingTime}.`),
      body: [
        h1(tr('Dziękujemy za zamówienie!', 'Thank you for your order!')),
        p(tr(`Płatność za zamówienie <strong>nr ${o.number}</strong> została przyjęta. Wysyłamy ${esc(o.site.shippingTime)} - numer przesyłki prześlemy w osobnej wiadomości.`,
             `The payment for order <strong>no. ${o.number}</strong> has been received. We dispatch ${esc(o.site.shippingTime)} - we will send the tracking number in a separate message.`)),
        o.site.noticeActive ? box(esc(o.site.noticeText), 'warn') : '',
        rows([
          ...o.items.map((i) => ({ label: `${i.name} × ${i.qty}`, value: zl(i.total) })),
          ...(codeDiscount ? [{ label: tr('Kod rabatowy', 'Discount code'), value: `−${zl(codeDiscount)}`, muted: true }] : []),
          { label: tr('Dostawa', 'Delivery'), value: zl(0), muted: true },
          { label: tr('Razem', 'Total'), value: zl(o.total), strong: true },
        ]),
        kv([
          [tr('Dostawa', 'Delivery'), esc(o.delivery) + (o.pointName ? `<br><span style="color:${MUTED};font-size:13px;">${esc(o.pointName)}</span>` : '')],
          ...(o.invoice ? [[tr('Faktura', 'Invoice'), tr('wyślemy osobno na ten adres e-mail', 'we will send it separately to this e-mail address')] as [string, string]] : []),
        ]),
        button(acc(o), tr('Zobacz zamówienie', 'View your order')),
      ].join(''),
    });
  });
}

export function orderConfirmationBankHtml(o: Base & {
  number: number; total: number; items: Line[]; delivery: string; invoice: boolean; pointName?: string;
}) {
  // Importujemy tutaj, żeby uniknąć circular import (email-templates ← bank-transfer)
  const { BANK_ACCOUNT, bankTitle } = require('./bank-transfer') as typeof import('./bank-transfer');
  return withLang(o, () => {
    const sum = o.items.reduce((s, i) => s + i.total, 0);
    const codeDiscount = Math.max(0, sum - o.total);
    return layout({
      ...o, preheader: tr(`Zamówienie nr ${o.number} czeka na Twój przelew: ${zl(o.total)}.`, `Order no. ${o.number} is waiting for your transfer: ${zl(o.total)}.`),
      body: [
        h1(tr('Dziękujemy za zamówienie!', 'Thank you for your order!')),
        p(tr(`Zamówienie <strong>nr ${o.number}</strong> zostało przyjęte. Wyślemy je do realizacji po zaksięgowaniu przelewu.`, `Order <strong>no. ${o.number}</strong> has been received. We will process it once your transfer is received.`)),
        o.site.noticeActive ? box(esc(o.site.noticeText), 'warn') : '',
        rows([
          ...o.items.map((i) => ({ label: `${i.name} × ${i.qty}`, value: zl(i.total) })),
          ...(codeDiscount ? [{ label: tr('Kod rabatowy', 'Discount code'), value: `−${zl(codeDiscount)}`, muted: true }] : []),
          { label: tr('Dostawa', 'Delivery'), value: zl(0), muted: true },
          { label: tr('Do zapłaty przelewem', 'To pay by bank transfer'), value: zl(o.total), strong: true },
        ]),
        box([
          `<strong style="font-size:15px">${tr('Dane do przelewu', 'Bank transfer details')}</strong>`,
          `${tr('Tytuł', 'Reference')}: <strong>${esc(bankTitle(o.number))}</strong>`,
          `${tr('Numer rachunku', 'Account number')}:<br><strong style="font-size:17px;letter-spacing:0.5px;font-variant-numeric:tabular-nums">${esc(BANK_ACCOUNT)}</strong>`,
          `<span style="font-size:13px;color:${MUTED}">${tr('Prosimy o wpłatę bezpośrednio na powyższy numer. Zamówienie zostanie przekazane do realizacji po zaksięgowaniu kwoty na naszym koncie.', 'Please pay directly to the account above. The order will be processed once the amount is received in our account.')}</span>`,
        ].join('<br><br>')),
        kv([
          [tr('Dostawa', 'Delivery'), esc(o.delivery) + (o.pointName ? `<br><span style="color:${MUTED};font-size:13px;">${esc(o.pointName)}</span>` : '')],
          ...(o.invoice ? [[tr('Faktura', 'Invoice'), tr('wyślemy osobno na ten adres e-mail', 'we will send it separately to this e-mail address')] as [string, string]] : []),
        ]),
      ].join(''),
    });
  });
}

export function orderShippedHtml(o: Base & { number: number; carrier: string; tracking: string; trackingUrl: string }) {
  return withLang(o, () => layout({
    ...o, preheader: tr(`Zamówienie nr ${o.number} jest w drodze. Numer przesyłki: ${o.tracking}`, `Order no. ${o.number} is on its way. Tracking number: ${o.tracking}`),
    body: [
      h1(tr('Twoja paczka jest w drodze', 'Your parcel is on its way')),
      p(tr(`Zamówienie <strong>nr ${o.number}</strong> zostało nadane (${esc(o.carrier)}).`, `Order <strong>no. ${o.number}</strong> has been dispatched (${esc(o.carrier)}).`)),
      box(`${tr('Numer przesyłki', 'Tracking number')}<br><span style="font-size:20px;letter-spacing:1px;">${esc(o.tracking)}</span>`),
      button(o.trackingUrl, tr('Śledź przesyłkę', 'Track your parcel')),
      p(tr('Przy odbiorze z Paczkomatu InPost wyśle Ci SMS i e-mail z kodem odbioru.', 'For Parcel Locker deliveries, InPost will send you a text message and e-mail with a collection code.'), { muted: true, size: 14 }),
    ].join(''),
  }));
}

export function paymentLinkHtml(o: Base & { number: number; firstName: string; items: Line[]; extraDiscount: number; total: number; paymentUrl: string }) {
  return layout({
    ...o, preheader: `Zamówienie nr ${o.number} czeka na płatność: ${zl(o.total)}.`,
    body: [
      h1(`Dzień dobry ${o.firstName}`),
      p(`Przygotowaliśmy dla Ciebie zamówienie <strong>nr ${o.number}</strong>. Zapłać BLIK-iem, przelewem lub kartą - zajmie to chwilę.`),
      rows([
        ...o.items.map((i) => ({ label: `${i.name} × ${i.qty}`, value: zl(i.total) })),
        ...(o.extraDiscount ? [{ label: 'Rabat', value: `−${zl(o.extraDiscount)}`, muted: true }] : []),
        { label: 'Dostawa', value: '0,00 zł', muted: true },
        { label: 'Do zapłaty', value: zl(o.total), strong: true },
      ]),
      button(o.paymentUrl, `Zapłać ${zl(o.total)}`),
      p('Link jest ważny 7 dni. Po opłaceniu wyślemy potwierdzenie, a potem numer przesyłki.', { muted: true, size: 14 }),
    ].join(''),
  });
}

export function treatmentReminderHtml(o: Base & {
  firstName: string | null; days: number; packs: number; code: string | null; pct: number; validDays: number; orderUrl: string; unsubscribe: string;
  discountText?: string; validText?: string; // kod z Kodów rabatowych: wysokość rabatu i data ważności
}) {
  return withLang(o, () => layout({
    ...o, unsubscribe: o.unsubscribe, reason: tr('Wysyłamy to przypomnienie, bo zgodziłeś się na wiadomości od Can-C.', 'We are sending this reminder because you agreed to receive messages from Can-C.'),
    preheader: o.days > 0 ? tr(`Zapas kropli skończy się za ok. ${o.days} dni - zamów z wyprzedzeniem.`, `Your supply of drops will run out in about ${o.days} days - order in advance.`) : tr('Zapas kropli właśnie się skończył.', 'Your supply of drops has just run out.'),
    body: [
      h1(o.days > 0 ? tr('Kończy Ci się zapas kropli', 'Your supply of drops is running low') : tr('Czas na kolejne opakowanie', 'Time for another pack')),
      p(`${tr('Dzień dobry', 'Hello')}${o.firstName ? ` ${esc(o.firstName)}` : ''},`),
      p(o.days > 0
        ? tr(`według naszych wyliczeń zapas z ostatniego zamówienia (${o.packs} op.) skończy się za około <strong>${o.days} ${o.days === 1 ? 'dzień' : 'dni'}</strong>.`, `by our estimate, the supply from your last order (${o.packs} ${o.packs === 1 ? 'pack' : 'packs'}) will run out in about <strong>${o.days} ${o.days === 1 ? 'day' : 'days'}</strong>.`)
        : tr(`według naszych wyliczeń zapas z ostatniego zamówienia (${o.packs} op.) właśnie się skończył.`, `by our estimate, the supply from your last order (${o.packs} ${o.packs === 1 ? 'pack' : 'packs'}) has just run out.`)),
      p(tr(`Żeby nie przerywać kuracji, zamów kolejne opakowania z wyprzedzeniem. Wysyłamy ${esc(o.site.shippingTime)}, dostawa jest bezpłatna.`, `To avoid a break, order your next packs in advance. We dispatch ${esc(o.site.shippingTime)} and delivery is free.`)),
      o.code ? p(o.discountText ? tr(`Mamy dla Ciebie rabat <strong>${esc(o.discountText)}</strong>:`, `Here is a discount of <strong>${esc(o.discountText)}</strong> for you:`) : tr(`Dla stałych klientów mamy rabat <strong>${o.pct}%</strong>:`, `As a returning customer you get <strong>${o.pct}%</strong> off:`)) : '',
      o.code ? codeBox(o.code, o.discountText ? tr(`${o.validText ? `ważny do ${o.validText} · ` : ''}doda się sam po kliknięciu przycisku`, `${o.validText ? `valid until ${o.validText} · ` : ''}applied automatically when you click the button`) : tr(`ważny ${o.validDays} dni · doda się sam po kliknięciu przycisku`, `valid for ${o.validDays} days · applied automatically when you click the button`)) : '',
      button(o.orderUrl, tr('Zamów ponownie ten sam zestaw', 'Order the same set again')),
      p(tr('Przycisk otwiera koszyk z produktami z Twojego ostatniego zamówienia', 'The button opens your cart with the products from your last order') + (o.code ? tr(' i od razu dolicza rabat', ' with the discount already applied') : '') + tr('. Ilości możesz zmienić przed zamówieniem.', '. You can change the quantities before ordering.'), { muted: true, size: 14 }),
      box(tr('Dłuższa kuracja = niższa cena: <strong>2 opakowania −8%</strong>, <strong>4 opakowania −10%</strong>.', 'Buy more, pay less: <strong>2 packs −8%</strong>, <strong>4 packs −10%</strong>.'), 'plain'),
    ].join(''),
  }));
}

export function personalCodeHtml(o: Base & { firstName: string | null; message: string; code: string; val: string; minTotal: number; endsAt: string }) {
  return layout({
    ...o, preheader: `Twój osobisty kod rabatowy: ${o.val}.`,
    body: [
      h1(`Rabat ${o.val} dla Ciebie`),
      p(`Dzień dobry${o.firstName ? ` ${esc(o.firstName)}` : ''},`),
      p(esc(o.message || 'dziękujemy, że jesteś z nami. Przygotowaliśmy dla Ciebie osobisty kod rabatowy.')),
      codeBox(o.code, `${o.val}${o.minTotal ? ` od ${zl(o.minTotal)}` : ''} · ważny do ${new Date(o.endsAt).toLocaleDateString('pl-PL', { timeZone: 'Europe/Warsaw' })}`),
      button(`${o.origin}/produkt/krople-can-c/`, 'Przejdź do sklepu'),
      p('Kod znajdziesz też w swoim koncie w sklepie.', { muted: true, size: 14 }),
    ].join(''),
  });
}

export function withdrawalConfirmHtml(o: Base & { name: string; number: number; when: string; scopeText: string; note: string }) {
  return withLang(o, () => layout({
    ...o, preheader: tr(`Otrzymaliśmy oświadczenie o odstąpieniu od umowy (zamówienie nr ${o.number}).`, `We have received your withdrawal statement (order no. ${o.number}).`),
    body: [
      h1(tr('Potwierdzenie odstąpienia od umowy', 'Withdrawal confirmation')),
      p(`${tr('Dzień dobry', 'Hello')} ${esc(o.name)},`),
      p(tr(`potwierdzamy otrzymanie oświadczenia o odstąpieniu od umowy sprzedaży (zamówienie <strong>nr ${o.number}</strong>).`, `we confirm receipt of your statement of withdrawal from the purchase (order <strong>no. ${o.number}</strong>).`)),
      kv([[tr('Otrzymano', 'Received'), esc(o.when)], [tr('Zakres', 'Scope'), esc(o.scopeText)], ...(o.note ? [[tr('Uwagi', 'Notes'), esc(o.note)] as [string, string]] : [])]),
      p(`<strong>${tr('Co dalej', 'Next steps')}</strong>`),
      steps([
        tr(`Odeślij produkt w ciągu 14 dni - najwygodniej przez <a href="${esc(o.site.returnsUrl)}" style="color:${INK};">formularz szybkich zwrotów</a> albo na adres: ${esc(o.site.company)}, ${esc(o.site.address)}.`,
           `Send the product back within 14 days - most easily via the <a href="${esc(o.site.returnsUrl)}" style="color:${INK};">quick returns form</a> or to: ${esc(o.site.company)}, ${esc(o.site.address)}.`),
        tr('Zwrócimy pieniądze tą samą metodą płatności w ciągu 14 dni. Możemy wstrzymać zwrot do otrzymania produktu lub dowodu nadania.', 'We will refund the money using the same payment method within 14 days. We may withhold the refund until we receive the product or proof of dispatch.'),
      ]),
      button(o.site.returnsUrl, tr('Wygeneruj etykietę zwrotną', 'Generate a return label')),
      box(tr('Zwrotowi podlegają produkty w nienaruszonym, fabrycznie zamkniętym opakowaniu.', 'Only products in intact, factory-sealed packaging can be returned.'), 'plain'),
    ].join(''),
  }));
}

export function backInStockHtml(o: Base & { productName: string; productUrl: string; image?: string | null }) {
  return layout({
    ...o, preheader: `${o.productName} - znów dostępne.`,
    reason: 'To jednorazowe powiadomienie - zapisałeś się na nie na stronie produktu.',
    body: [
      h1('Znów dostępne!'),
      p(`Produkt, na który czekasz, wrócił do sprzedaży:`),
      o.image ? `<a href="${esc(o.productUrl)}"><img src="${esc(o.image)}" width="240" alt="${esc(o.productName)}" style="display:block;width:240px;max-width:100%;height:auto;margin:0 0 16px;border:0;"></a>` : '',
      p(`<strong>${esc(o.productName)}</strong>`, { size: 18 }),
      button(o.productUrl, 'Zamów teraz'),
    ].join(''),
  });
}

// Zwrot środków (admin: akcja „Zwrot” w zamówieniu)
export function orderRefundedHtml(o: Base & { number: number; firstName: string | null; amount: number; total: number; method: string; note: string }) {
  const partial = o.amount < o.total;
  return withLang(o, () => layout({
    ...o, preheader: tr(`Zwrot ${zl(o.amount)} za zamówienie nr ${o.number}.`, `Refund of ${zl(o.amount)} for order no. ${o.number}.`),
    body: [
      h1(tr('Zwrot środków', 'Refund')),
      p(o.firstName ? `${tr('Dzień dobry', 'Hello')} ${esc(o.firstName)},` : `${tr('Dzień dobry', 'Hello')},`),
      p(tr(`${partial ? 'zleciliśmy częściowy zwrot' : 'zleciliśmy zwrot'} pieniędzy za zamówienie <strong>nr ${o.number}</strong>.`, `we have issued a ${partial ? 'partial ' : ''}refund for order <strong>no. ${o.number}</strong>.`)),
      rows([
        ...(partial ? [{ label: tr('Wartość zamówienia', 'Order value'), value: zl(o.total), muted: true }] : []),
        { label: tr('Kwota zwrotu', 'Refund amount'), value: zl(o.amount), strong: true },
      ]),
      ...(o.note ? [box(esc(o.note).replace(/\n/g, '<br>'), 'plain')] : []),
      p(tr(`Pieniądze wrócą ${esc(o.method)}. Zwykle trwa to do 5 dni roboczych, w zależności od banku.`, `The money will be returned ${esc(o.method)}. This usually takes up to 5 working days, depending on your bank.`), { muted: true, size: 14 }),
    ].join(''),
  }));
}

// Kompletowanie zamówienia (admin: status „Kompletowanie”)
export function orderPackingHtml(o: Base & { number: number; firstName: string | null; items: Line[]; delivery: string; message?: string }) {
  return withLang(o, () => layout({
    ...o, preheader: tr(`Kompletujemy zamówienie nr ${o.number}. Wkrótce wyślemy numer przesyłki.`, `We are packing order no. ${o.number}. We will send the tracking number soon.`),
    body: [
      h1(tr('Kompletujemy Twoje zamówienie', 'We are packing your order')),
      p(o.firstName ? `${tr('Dzień dobry', 'Hello')} ${esc(o.firstName)},` : `${tr('Dzień dobry', 'Hello')},`),
      p(tr(`zamówienie <strong style="font-weight:500;">nr ${o.number}</strong> jest właśnie przygotowywane do wysyłki. Gdy paczka zostanie nadana, wyślemy numer przesyłki.`, `order <strong style="font-weight:500;">no. ${o.number}</strong> is being prepared for dispatch. Once the parcel is sent, we will e-mail you the tracking number.`)),
      ...(o.message ? [box(esc(o.message).replace(/\n/g, '<br>'), 'plain')] : []),
      rows(o.items.map((i) => ({ label: `${i.name} × ${i.qty}`, value: zl(i.total) }))),
      kv([[tr('Dostawa', 'Delivery'), esc(o.delivery)]]),
      button(acc(o), tr('Zobacz zamówienie', 'View your order')),
    ].join(''),
  }));
}

// Prośba o opinię po wysyłce: produkty z zamówienia, przy każdym 5 gwiazdek (kliknięcie = formularz z wybraną oceną)
export function reviewRequestHtml(o: Base & { firstName: string | null; number: number; items: { name: string; links: string[] }[]; unsubscribe?: string }) {
  const STAR = '#C9A86A';
  return withLang(o, () => {
    const block = (it: { name: string; links: string[] }) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;border:1px solid #DCE2EC;border-radius:16px;"><tr><td style="padding:16px 18px;">
      <div style="font-family:Poppins, Arial, Helvetica, sans-serif;font-size:16px;font-weight:400;color:#141C2B;margin:0 0 8px;">${esc(it.name)}</div>
      <div>${it.links.map((href, i) => `<a href="${esc(href)}" title="${i + 1} ${tr('na 5', 'out of 5')}" style="display:inline-block;margin-right:6px;font-size:30px;line-height:30px;color:${STAR};text-decoration:none;">&#9733;</a>`).join('')}</div>
      <div style="font-family:Arial, Helvetica, sans-serif;font-size:12px;color:#545D6E;margin-top:6px;">${tr('Kliknij gwiazdkę, żeby wystawić ocenę i dopisać kilka słów.', 'Click a star to rate and add a few words.')}</div>
    </td></tr></table>`;
    return layout({
      ...o, preheader: tr('Jak sprawdzają się krople? Twoja opinia pomoże innym w wyborze.', 'How are the drops working for you? Your review will help others choose.'),
      body: [
        h1(tr('Jak Ci się sprawdza zakup?', 'How is your purchase working for you?')),
        p(o.firstName ? `${tr('Dzień dobry', 'Hello')} ${esc(o.firstName)},` : `${tr('Dzień dobry', 'Hello')},`),
        p(tr(`dziękujemy za zamówienie nr ${o.number}. Mamy nadzieję, że wszystko dotarło w porządku. Jeśli masz chwilę, oceń produkty - opinie osób, które naprawdę kupiły, najbardziej pomagają innym klientom.`, `thank you for order no. ${o.number}. We hope everything arrived safely. If you have a moment, please rate the products - reviews from real buyers help other customers the most.`)),
        ...o.items.map(block),
        p(tr('Opinia pojawi się po sprawdzeniu przez nas i dostanie oznaczenie „Zweryfikowany zakup”. Publikujemy każdą rzetelną opinię - także krytyczną.', 'Your review will appear after we check it and will be marked “Verified purchase”. We publish every honest review - including critical ones.'), { muted: true, size: 14 }),
      ].join(''),
      ...(o.unsubscribe ? { unsubscribe: o.unsubscribe, reason: tr('Otrzymujesz tę wiadomość, bo kupiłeś produkt w sklepie can-c.pl.', 'You are receiving this message because you bought a product at can-c.pl.') } : {}),
    });
  });
}

// Wersja tekstowa maila wygenerowana z HTML (maile po angielsku): akapity, linki „tekst (adres)”, bez znaczników
export function htmlToText(html: string): string {
  const body = html.replace(/[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*$/i, '');
  return body
    .replace(/<div style="display:none[\s\S]*?<\/div>/i, '')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, t) => { const txt = t.replace(/<[^>]+>/g, '').trim(); return txt && !/^https?:/.test(txt) ? `${txt} (${href})` : href; })
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|h1|h2|tr|table|div)>/gi, '\n')
    .replace(/<\/td>/gi, '  ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#9733;/g, '*').replace(/&#847;|&zwnj;/g, '')
    .split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

// ---------- Powiadomienie dla sklepu o nowym zamówieniu (zawsze po polsku) ----------
export function shopOrderHtml(o: Base & {
  id: string; number: number; status: 'paid' | 'bank'; total: number; items: Line[]; discount: number;
  name: string; email: string; phone: string; delivery: string; payment: string;
  invoice: string | null; note: string | null; lang: MailLang;
}) {
  const st = o.status === 'paid'
    ? { label: 'Opłacone - do wysyłki', bg: '#E2F5EC', fg: '#1E7A4C' }
    : { label: 'Czeka na przelew', bg: '#FFF2E2', fg: '#B05E00' };
  const prev = CUR; CUR = 'pl';
  try {
    return layout({
      ...o, lang: 'pl',
      preheader: `Nowe zamówienie nr ${o.number} · ${zl(o.total)} · ${st.label}`,
      body: [
        `<span style="display:inline-block;padding:4px 12px;border-radius:99px;background:${st.bg};color:${st.fg};font-size:13px;font-weight:500;">${st.label}</span>`,
        h1(`Nowe zamówienie nr ${o.number}`),
        p(`${esc(o.name)} · ${zl(o.total)}${o.lang === 'en' ? ' · <strong>wersja angielska</strong> (klient dostaje maile po angielsku)' : ''}`),
        rows([
          ...o.items.map((i) => ({ label: `${i.name} × ${i.qty}`, value: zl(i.total) })),
          ...(o.discount ? [{ label: 'Rabaty', value: `−${zl(o.discount)}`, muted: true }] : []),
          { label: 'Dostawa', value: zl(0), muted: true },
          { label: 'Razem', value: zl(o.total), strong: true },
        ]),
        kv([
          ['Klient', `${esc(o.name)}<br><a href="mailto:${esc(o.email)}" style="color:${ACCENT_TEXT};">${esc(o.email)}</a>${o.phone ? `<br>${esc(o.phone)}` : ''}`],
          ['Dostawa', esc(o.delivery)],
          ['Płatność', esc(o.payment)],
          ...(o.invoice ? [['Faktura', esc(o.invoice)] as [string, string]] : []),
          ...(o.note ? [['Uwagi klienta', esc(o.note).replace(/\n/g, '<br>')] as [string, string]] : []),
        ]),
        o.status === 'bank' ? box('Zamówienie przekaż do realizacji po zaksięgowaniu wpłaty: w panelu „Oznacz jako opłacone”.', 'warn') : '',
        button(`${o.origin}/admin/#zamowienie/${o.id}`, 'Otwórz zamówienie w panelu'),
      ].join(''),
    });
  } finally { CUR = prev; }
}
