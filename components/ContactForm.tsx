'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ChangeEvent, type ComponentProps, type FormEvent, type ReactNode } from 'react';
import { copy, profile } from '@/content/resume';
import { track } from '@/lib/analytics';
import { Button } from './Button';
import { Icon } from './Icon';

const text = copy.contact;

// The contact form, written as sentences the visitor finishes: each question is a row under a rule,
// its opening words on the left and the answer on the right. Choices are radio rows divided by hairlines.
// The answers are posted to public/api/contact.php, which emails them to me. The site is a static export,
// so that PHP file is the only server code; under `next dev` it does not run and the form reports a failure.
// When sending fails, the visitor can open the answers as a ready-written email instead. That whole email
// travels in a mailto: link, and mail programs drop or cut a link that is too long (about 2,000 characters
// is the safe size), so the typed fields have length limits.

const endpoint = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/api/contact.php`;
const maxLink = 2000;
// The same limits as contact.php, checked here first so a wrong file is refused before anything is sent.
const maxFile = 5 * 1024 * 1024;
const fileTypes = ['pdf', 'docx', 'txt', 'md', 'png', 'jpg', 'jpeg', 'webp'];

// idle and sending show the form; sent replaces it with a thank-you; the rest show a message under the button.
type Status = 'idle' | 'sending' | 'sent' | 'invalid' | 'file' | 'failed';

// The answers as a mailto: link, for when the form cannot send on its own.
function mailLink(data: FormData, file: string | null) {
  const answer = (key: string) => String(data.get(key) ?? '').trim();
  const subject = encodeURIComponent(text.mail.subject(answer('name')));
  const link = (message: string) => {
    const lines = [
      `${text.need.label} ${answer('need')}`,
      answer('budget') ? `${text.budget.label} ${answer('currency')} ${answer('budget')}` : '',
      `${text.name.label} ${answer('name')}`,
      `${text.email.label} ${answer('email')}`,
      message ? `${text.message.label}\n${message}` : '',
      answer('source') ? `${text.source.label} ${answer('source')}` : '',
      file ? text.mail.attachNote(file) : '',
    ].filter(Boolean);
    return `mailto:${profile.email}?subject=${subject}&body=${encodeURIComponent(lines.join('\n\n'))}`;
  };
  // The limit is on the encoded link, where a space is three characters and a Devanagari letter nine,
  // so a message within its field limit can still be too long. It is then cut, by whole characters,
  // until the link fits; the visitor can finish it in the mail program.
  let message = Array.from(answer('message'));
  let href = link(message.join(''));
  while (href.length > maxLink && message.length) {
    message = message.slice(0, Math.floor(message.length * 0.9));
    href = link(`${message.join('')}…`);
  }
  return href;
}

const columns = 'grid gap-x-6 sm:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]';
// The focus mark is the page's usual 2px outline (globals.css), here in the accent at 50% and pulled
// in onto the field's edge (1px inside, 1px outside), so its top lies over the row's rule.
const field = 'w-full bg-transparent text-base text-ink placeholder:text-faint p-3 focus-visible:-outline-offset-1 focus-visible:outline-accent/50';

function Row({ label, labelId, htmlFor, required, children }: { label: string; labelId?: string; htmlFor?: string; required?: boolean; children: ReactNode }) {
  const Tag = htmlFor ? 'label' : 'p';
  return (
    <div className={`${columns} border-t border-line-strong`}>
      <Tag id={labelId} htmlFor={htmlFor} className="pt-[15px] pb-1 text-[18px] leading-[1.35] font-medium tracking-[-0.01em] sm:pb-[15px]">
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="text-accent">*</span>
            <span className="sr-only"> ({text.required})</span>
          </>
        ) : null}
      </Tag>
      {children}
    </div>
  );
}

function Choices({ name, options, labelId, required }: { name: string; options: string[]; labelId: string; required?: boolean }) {
  return (
    // A table of cells, two to a row, divided by hairlines: a rule down the middle and one above every row
    // after the first. An odd last choice takes the whole row. The chosen cell fills with the accent
    // colour at 60% and shows a tick; there is no radio circle. The rule of the next question closes the table.
    <div role="radiogroup" aria-labelledby={labelId} className="grid grid-cols-2">
      {options.map((option) => (
        <label
          key={option}
          className="group relative flex min-h-[54px] cursor-pointer items-center justify-between gap-2 border-line px-3 py-2 text-base leading-[1.3] transition-colors duration-150 odd:border-r nth-[n+3]:border-t last:odd:col-span-2 last:odd:border-r-0 hover:text-accent has-checked:bg-accent/60 has-checked:text-ink dark:has-checked:text-on-red has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent has-checked:has-focus-visible:outline-on-red"
        >
          <input type="radio" name={name} value={option} required={required} className="sr-only" />
          <span>{option}</span>
          <Icon name="check" size={18} className="flex-none opacity-0 transition-opacity duration-150 group-has-checked:opacity-100" />
        </label>
      ))}
    </div>
  );
}

// The alert box for the form's two outcomes: green with a tick when the message was sent, the accent
// colour with an exclamation mark when it was not. A round icon, a bold title, a line of text and,
// when given, a button under them.
function Notice({ tone, title, body, children, ...rest }: { tone: 'ok' | 'problem'; title: string; body: string; children?: ReactNode } & ComponentProps<'div'>) {
  const ok = tone === 'ok';
  return (
    <div {...rest} className={`flex items-start gap-3.5 rounded-[6px] border p-4 sm:p-5 ${ok ? 'border-ok/45 bg-ok/10' : 'border-accent/45 bg-accent/10'}`}>
      <span aria-hidden="true" className={`grid size-8 flex-none place-items-center rounded-full text-bg ${ok ? 'bg-ok' : 'bg-accent'}`}>
        <Icon name={ok ? 'check' : 'alert'} size={18} />
      </span>
      <div className="grid min-w-0 justify-items-start gap-1 pt-[3px]">
        <p className="m-0 text-[18px] leading-[1.35] font-medium tracking-[-0.01em] text-ink">{title}</p>
        <p className="m-0 text-base leading-[1.45] text-muted">{body}</p>
        {children ? <div className="mt-3">{children}</div> : null}
      </div>
    </div>
  );
}

export function ContactForm() {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  // When the form appeared. contact.php treats a form sent within three seconds as a script.
  const opened = useRef(0);
  const [file, setFile] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  // The thank-you takes the place of the form, so focus moves to it: a screen reader reads it out
  // and the page scrolls to it.
  useEffect(() => {
    if (status === 'sent') thanks.current?.focus();
  }, [status]);

  const removeFile = () => {
    if (fileInput.current) fileInput.current.value = '';
    setFile(null);
    setStatus((now) => (now === 'file' ? 'idle' : now));
  };

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    if (!chosen) return setFile(null);
    const type = chosen.name.split('.').pop()?.toLowerCase() ?? '';
    if (chosen.size > maxFile || !fileTypes.includes(type)) {
      event.target.value = '';
      setFile(null);
      return setStatus('file');
    }
    setFile(chosen.name);
    setStatus((now) => (now === 'file' ? 'idle' : now));
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    data.set('elapsed', String(Math.round(performance.now() - opened.current)));
    setStatus('sending');
    try {
      const response = await fetch(endpoint, { method: 'POST', body: data });
      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (result.ok) {
        setStatus('sent');
        // Only the kind of project, from the form's own list. Nothing the visitor typed is recorded.
        track('form_submit', { need: String(data.get('need') ?? '') });
      } else setStatus(result.error === 'invalid' || result.error === 'file' ? result.error : 'failed');
    } catch {
      // No connection, or no PHP behind the address (as under `next dev`).
      setStatus('failed');
    }
  };

  const sendAsEmail = () => {
    if (!form.current) return;
    track('contact_click', { method: 'email', location: 'form-fallback' });
    window.location.href = mailLink(new FormData(form.current), file);
  };

  const again = () => {
    setFile(null);
    setStatus('idle');
    opened.current = performance.now();
  };

  if (status === 'sent') {
    return (
      <div className="border-t border-line-strong pt-8">
        <Notice ref={thanks} tabIndex={-1} role="status" tone="ok" title={text.status.sentTitle} body={text.status.sentBody}>
          <Button variant="outline" size="sm" onClick={again}>
            {text.status.again}
          </Button>
        </Notice>
      </div>
    );
  }

  const sending = status === 'sending';
  const problem = status === 'invalid' || status === 'file' || status === 'failed' ? text.status[status] : null;

  return (
    <form ref={form} onSubmit={send} className="grid">
      <Row label={text.need.label} labelId={`${id}-need`} required>
        <Choices name="need" options={text.need.options} labelId={`${id}-need`} required />
      </Row>
      {/* The currency sits before the amount, as it is written: "USD 2,000". Digits, commas, dots and spaces only. */}
      <Row label={text.budget.label} htmlFor={`${id}-budget`}>
        <div className="flex h-[54px] items-center">
          <select name="currency" aria-label={text.budget.currencyLabel} defaultValue={text.budget.currencies[0]} className="h-9 flex-none cursor-pointer rounded-[6px] border border-line-strong bg-surface px-2 text-[14px] text-ink transition-colors duration-150 hover:border-ink">
            {text.budget.currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
          <input id={`${id}-budget`} name="budget" type="text" inputMode="decimal" pattern="[0-9][0-9,. ]*" maxLength={15} autoComplete="off" placeholder={text.budget.placeholder} className={`${field} h-[54px] min-w-0`} />
        </div>
      </Row>
      <Row label={text.name.label} htmlFor={`${id}-name`} required>
        <input id={`${id}-name`} name="name" type="text" required maxLength={80} autoComplete="name" placeholder={text.name.placeholder} className={`${field} h-[54px]`} />
      </Row>
      <Row label={text.email.label} htmlFor={`${id}-email`} required>
        <input id={`${id}-email`} name="email" type="email" required maxLength={120} autoComplete="email" placeholder={text.email.placeholder} className={`${field} h-[54px]`} />
      </Row>
      <Row label={text.message.label} htmlFor={`${id}-message`}>
        <div className="grid justify-items-start gap-4 pb-7">
          <textarea id={`${id}-message`} name="message" rows={4} maxLength={1200} placeholder={text.message.placeholder} className={`${field} resize-none pt-[13px] leading-[1.5]`} />
          <div className="flex flex-wrap items-center gap-2">
            <label
              data-pinch=""
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[6px] border border-line-strong bg-surface px-3.5 text-[14px] font-light text-ink transition-colors duration-150 hover:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <Icon name="clip" size={14} className="text-accent" />
              <span className="max-w-[16rem] truncate">{file ?? text.attach}</span>
              <input ref={fileInput} type="file" name="brief" accept={fileTypes.map((type) => `.${type}`).join(',')} className="sr-only" onChange={chooseFile} />
            </label>
            {file ? <Button variant="ghost" size="sm" lead="close" title={text.removeFile} onClick={removeFile} /> : null}
          </div>
        </div>
      </Row>
      <Row label={text.source.label} labelId={`${id}-source`}>
        <Choices name="source" options={text.source.options} labelId={`${id}-source`} />
      </Row>
      {/* People never see or reach this field; a script that fills every field gives itself away. */}
      <div aria-hidden="true" className="sr-only">
        <label>
          {text.trap}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {/* The button runs the full width of the form; the line about agreeing comes after it. */}
      <div className="grid gap-5 border-t border-line-strong pt-8">
        <Button type="submit" variant="red" arrow={sending ? undefined : 'arrow-right'} disabled={sending} className="w-full">
          {sending ? text.status.sending : text.send}
        </Button>
        {problem ? (
          <Notice role="alert" tone="problem" title={problem.title} body={problem.body}>
            {status === 'failed' && profile.email ? (
              <Button variant="outline" size="sm" arrow="arrow-up-right" onClick={sendAsEmail}>
                {text.status.fallback}
              </Button>
            ) : null}
          </Notice>
        ) : null}
        <p className="m-0 text-[14px] leading-[1.45] text-muted">
          <span aria-hidden="true" className="text-accent">* </span>
          {text.consent}{' '}
          <Link href="/privacy/" className="text-ink underline underline-offset-4 hover:text-accent">
            {text.privacy}
          </Link>
        </p>
      </div>
    </form>
  );
}
