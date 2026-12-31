import { FormEvent, useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { SocialLink } from '../types/resume';

interface ContactSectionProps {
  email: string;
  phone: string;
  location: string;
  availability: string;
  socials: SocialLink[];
  copiedEmail: boolean;
  onCopyEmail: () => void;
}

export function ContactSection({
  email,
  phone,
  location,
  availability,
  socials,
  copiedEmail,
  onCopyEmail,
}: ContactSectionProps) {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = senderName.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedMessage) {
      setStatus('Please enter your name and a short message.');
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${trimmedName}`);
    const body = encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail || 'Not provided'}\n\n${trimmedMessage}`
    );
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setStatus('Opening your email app with this message ready to send.');
  };

  const handleCopyDraft = async () => {
    const draft = [
      `To: ${email}`,
      senderName.trim() ? `From: ${senderName.trim()}` : '',
      senderEmail.trim() ? `Reply-To: ${senderEmail.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '')
      .join('\n');

    try {
      await navigator.clipboard.writeText(draft);
      setCopiedMessage(true);
      window.setTimeout(() => setCopiedMessage(false), 2400);
    } catch {
      setStatus('Could not copy automatically. Please select and copy your message.');
    }
  };

  return (
    <section
      id="contact"
      className="hero-atmosphere scroll-mt-16 border-t border-line bg-canvas"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:pr-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left contact details */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs text-accent">05. Contact</p>
              <h2 className="section-headline mt-2 font-display font-bold text-ink">
                Let&apos;s build something reliable together.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary sm:text-base">
                {availability}. Reach out for full-time opportunities, product collaborations, or freelance builds.
              </p>

              <div className="mt-8 space-y-4 border-t border-line pt-6 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-w-0 items-center gap-2.5 text-ink transition-colors hover:text-accent"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span className="truncate">{email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={onCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-accent"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                {phone ? (
                  <p className="inline-flex items-center gap-2.5 font-mono text-xs text-ink-secondary tabular-nums">
                    <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{phone}</span>
                  </p>
                ) : null}

                {location ? (
                  <p className="flex items-center gap-2.5 text-sm text-ink-secondary">
                    <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{location}</span>
                  </p>
                ) : null}
              </div>
            </div>

            {socials.length > 0 ? (
              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-line pt-6 text-sm font-medium text-ink-secondary">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-accent"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Right interactive inquiry form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
              noValidate
            >
              <h3 className="font-display text-lg font-bold text-ink">Send a direct message</h3>
              <p className="mt-1 text-xs text-ink-muted">
                Opens a pre-filled email draft in your mail app so your message goes straight to my inbox.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(event) => {
                      setSenderName(event.target.value);
                      if (status) setStatus(null);
                    }}
                    placeholder="Alex Rivera"
                    className="w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={senderEmail}
                    onChange={(event) => setSenderEmail(event.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (status) setStatus(null);
                  }}
                  placeholder="Tell me about the role, project, or timeline..."
                  className="w-full rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                />
              </div>

              {status ? (
                <p className="mt-3 text-xs font-medium text-accent">{status}</p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Message
                </button>

                <button
                  type="button"
                  disabled={!message.trim()}
                  onClick={handleCopyDraft}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-canvas px-4 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:border-accent hover:text-ink disabled:opacity-45"
                >
                  {copiedMessage ? (
                    <>
                      <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                      Copied Draft
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Draft
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
