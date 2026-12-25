import { useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  Globe,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { usePortfolioContent } from '../context/PortfolioContentContext';
import { Monogram } from '../components/Monogram';
import { EditorialReveal, SectionHeader } from '../components/EditorialPrimitives';
import { downloadResume } from '../utils/resumeGenerator';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot: string;
}

export function ContactSection() {
  const { content } = usePortfolioContent();
  const profile = content.profile;
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: '',
    message: '',
    honeypot: '',
  });
  const [error, setError] = useState('');
  const [fallbackMailto, setFallbackMailto] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setFallbackMailto(null);

    if (form.honeypot.trim()) {
      // Silently ignore automated spam submissions
      setSubmitted(true);
      return;
    }

    const name = form.name.trim();
    const senderEmail = form.email.trim();
    const message = form.message.trim();

    if (!name || !senderEmail || !message) {
      setError('Please complete your name, email address and message.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const recipient = profile.email.trim() || 'salunkhevaishnavi2001@gmail.com';
    const subjectText = form.subject.trim()
      ? form.subject.trim()
      : `Portfolio inquiry from ${name}`;
    const bodyText = `Name: ${name}\nEmail: ${senderEmail}\n\n${message}`;
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
      subjectText
    )}&body=${encodeURIComponent(bodyText)}`;

    setSending(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', senderEmail);
      formData.append('subject', subjectText);
      formData.append('message', message);
      formData.append('_subject', subjectText);
      formData.append('_replyto', senderEmail);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');

      const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as {
        success?: string | boolean;
        message?: string;
      } | null;

      const serverMsg = typeof data?.message === 'string' ? data.message : '';
      const needsActivation = /activat/i.test(serverMsg);

      if (needsActivation) {
        setError(
          `One-time setup: FormSubmit just sent an activation link to ${recipient}. Please open it (check Spam/Promotions too) and click "Activate Form" — then try sending again.`
        );
        setFallbackMailto(mailtoUrl);
        return;
      }

      if (!response.ok || data?.success === 'false' || data?.success === false) {
        setError(
          serverMsg
            ? `Email service message: ${serverMsg}`
            : 'Could not deliver the message automatically right now.'
        );
        setFallbackMailto(mailtoUrl);
        return;
      }

      setSubmitted(true);
    } catch {
      setError(
        'Could not reach the email service from this browser or preview window. You can send directly using your email app below.'
      );
      setFallbackMailto(mailtoUrl);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="surface-burgundy-gradient text-[#F7F1E9] pt-12 sm:pt-14 lg:pt-16 pb-8 relative overflow-hidden"
    >
      <div className="editorial-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column: Headline, ambient 3D seal & direct channels */}
          <div className="lg:col-span-5 flex flex-col gap-7">
            <EditorialReveal>
              <SectionHeader
                number="06"
                label="Contact"
                title={content.contact.sectionTitle}
                tone="dark"
              />
              <p className="mt-4 text-[15px] leading-[1.68] text-[#E6DDD1]/90 max-w-[44ch]">
                {content.contact.intro}
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.08} className="space-y-4 border-t border-[#C5A46D]/22 pt-7 text-[14.5px]">
              <div className="flex items-center justify-between gap-3">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-3 text-[#F7F1E9] hover:text-[#DFC89D] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] tracking-[0.12em] uppercase text-[#DFC89D] border border-[#C5A46D]/30 hover:border-[#DFC89D] transition-colors cursor-pointer shrink-0"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 text-[#E6DDD1] hover:text-[#DFC89D] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>{profile.phone}</span>
              </a>

              <p className="flex items-center gap-3 text-[#E6DDD1]">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>{profile.location}</span>
              </p>

              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-[#E6DDD1] hover:text-[#DFC89D] transition-colors"
              >
                <Linkedin className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>{profile.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
              </a>

              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-[#E6DDD1] hover:text-[#DFC89D] transition-colors"
              >
                <Globe className="w-4 h-4 text-[#C5A46D] shrink-0" aria-hidden="true" />
                <span>{profile.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
              </a>
            </EditorialReveal>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => downloadResume(content)}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#C5A46D] text-[#291923] text-[12px] font-semibold tracking-[0.14em] uppercase hover:bg-[#DFC89D] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Resume</span>
              </button>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-[#C5A46D]/45 text-[#F7F1E9] text-[12px] font-medium tracking-[0.14em] uppercase hover:border-[#DFC89D] hover:text-[#DFC89D] transition-colors"
              >
                <span>Connect on LinkedIn</span>
              </a>
            </div>
          </div>

          {/* Right column: Clean open contact form */}
          <EditorialReveal delay={0.12} className="lg:col-span-7">
            <div className="pt-2 lg:pt-8">
              <h3 className="font-serif text-[28px] sm:text-[32px] text-[#F7F1E9]">
                Send a Note
              </h3>
              <p className="mt-2 text-[14px] text-[#B7A99B]">
                Messages are sent directly to{' '}
                <span className="text-[#E6DDD1]">{profile.email}</span>.
              </p>

              {submitted ? (
                <div className="mt-8 py-10 border-t border-b border-[#C5A46D]/25 space-y-5">
                  <p className="font-serif text-[28px] text-[#DFC89D]">
                    Thank you — your message has been sent.
                  </p>
                  <p className="text-[14.5px] leading-[1.7] text-[#E6DDD1]">
                    Your inquiry has been delivered to{' '}
                    <span className="text-[#F7F1E9] font-medium">{profile.email}</span>. I will
                    get back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setError('');
                      setFallbackMailto(null);
                      setForm({ name: '', email: '', subject: '', message: '', honeypot: '' });
                    }}
                    className="inline-flex items-center px-5 py-2.5 border border-[#C5A46D]/50 text-[12px] tracking-[0.14em] uppercase text-[#F7F1E9] hover:border-[#DFC89D] hover:text-[#DFC89D] transition-colors cursor-pointer"
                  >
                    Write Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
                  {/* Hidden anti-spam honeypot */}
                  <input
                    type="text"
                    name="_honey"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.honeypot}
                    onChange={(e) => setForm((f) => ({ ...f, honeypot: e.target.value }))}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#DFC89D] mb-2"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Your name"
                        className="w-full bg-transparent border-b border-[#C5A46D]/35 focus:border-[#DFC89D] py-3 text-[15px] text-[#F7F1E9] placeholder:text-[#B7A99B]/55 outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#DFC89D] mb-2"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="you@company.com"
                        className="w-full bg-transparent border-b border-[#C5A46D]/35 focus:border-[#DFC89D] py-3 text-[15px] text-[#F7F1E9] placeholder:text-[#B7A99B]/55 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#DFC89D] mb-2"
                    >
                      Subject (Optional)
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                      placeholder="Product management, IT project delivery, or collaboration"
                      className="w-full bg-transparent border-b border-[#C5A46D]/35 focus:border-[#DFC89D] py-3 text-[15px] text-[#F7F1E9] placeholder:text-[#B7A99B]/55 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[11px] font-medium tracking-[0.18em] uppercase text-[#DFC89D] mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Tell me a little about what you are working on..."
                      className="w-full bg-transparent border-b border-[#C5A46D]/35 focus:border-[#DFC89D] py-2.5 text-[15px] text-[#F7F1E9] placeholder:text-[#B7A99B]/55 outline-none resize-y transition-colors"
                    />
                  </div>

                  {error && (
                    <div role="alert" className="text-[13px] text-[#F5C5B8] space-y-2">
                      <p>{error}</p>
                      {fallbackMailto && (
                        <a
                          href={fallbackMailto}
                          className="inline-block underline text-[#DFC89D] hover:text-[#F7F1E9] text-[12px] uppercase tracking-[0.12em]"
                        >
                          Open in Email App Instead
                        </a>
                      )}
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#C5A46D] text-[#291923] text-[12px] font-semibold tracking-[0.14em] uppercase hover:bg-[#DFC89D] disabled:opacity-65 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      {sending ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Send Inquiry</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </EditorialReveal>
        </div>

        {/* Refined Editorial Footer */}
        <footer className="mt-10 pt-6 border-t border-[#C5A46D]/22">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <Monogram className="w-10 h-10 shrink-0" tone="light" />
              <div>
                <p className="font-serif text-[20px] text-[#F7F1E9]">{profile.name}</p>
                <p className="text-[12px] text-[#B7A99B]">{profile.role}</p>
              </div>
            </div>

            <nav
              className="flex flex-wrap items-center gap-x-7 gap-y-2 text-[12.5px] text-[#E6DDD1]/80"
              aria-label="Footer navigation"
            >
              <a href="#about" className="hover:text-[#DFC89D] transition-colors">About</a>
              <a href="#thinking" className="hover:text-[#DFC89D] transition-colors">Thinking</a>
              <a href="#journey" className="hover:text-[#DFC89D] transition-colors">Experience</a>
              <a href="#capabilities" className="hover:text-[#DFC89D] transition-colors">Capabilities</a>
              <a href="#contact" className="hover:text-[#DFC89D] transition-colors">Contact</a>
            </nav>
          </div>

          <div className="mt-7 pt-5 border-t border-[#F7F1E9]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] text-[#B7A99B]">
            <p className="font-serif italic text-[17px] text-[#DFC89D]">
              {content.contact.footerClosing}
            </p>
            <p>
              &copy; {new Date().getFullYear()} {profile.name} · {profile.location}
            </p>
          </div>
        </footer>
      </div>
    </section>
  );
}
