import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { EMAILJS_CONFIG } from '@/config/emailConfig';
import { EMAIL, GITHUB, LINKEDIN, LOCATION } from '@/data/site';

type Status = 'idle' | 'sending' | 'sent' | 'failed';

const field =
  'mt-2 w-full rounded-md border border-white/30 bg-white/[0.06] px-4 py-3 text-white placeholder:text-white/60 focus:border-white focus:outline-none focus:ring-1 focus:ring-white';

const Contact = () => {
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus('sending');
    try {
      await emailjs.sendForm(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID,
        form,
        EMAILJS_CONFIG.PUBLIC_KEY
      );
      form.reset();
      setStatus('sent');
    } catch (error) {
      console.error('Failed to send email:', error);
      setStatus('failed');
    }
  };

  return (
    <section id="contact" className="bg-[hsl(var(--olive))] pt-24 text-white lg:pt-36">
      <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <h2 className="section-title">Let&rsquo;s connect</h2>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-white/85">
            I&rsquo;m always open to discussing new projects, creative ideas, or opportunities to be part of your
            vision.
          </p>
          <a
            href={`mailto:${EMAIL}`}
            className="mt-10 inline-block text-xl font-medium underline decoration-white/50 underline-offset-8 hover:decoration-white sm:text-2xl"
          >
            {EMAIL}
          </a>
          <p className="mt-6 text-white/85">{LOCATION}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          onChange={() => status !== 'idle' && status !== 'sending' && setStatus('idle')}
          className="space-y-6 lg:col-span-5 lg:col-start-8"
        >
          <label className="block font-medium">
            Name
            <input type="text" name="name" autoComplete="name" required className={field} />
          </label>
          <label className="block font-medium">
            Email
            <input type="email" name="email" autoComplete="email" required className={field} />
          </label>
          <label className="block font-medium">
            Message
            <textarea
              name="message"
              rows={5}
              required
              placeholder="Hi Vatsal, I'd like to chat about..."
              className={`${field} resize-y`}
            />
          </label>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="rounded-md bg-white px-6 py-3.5 font-medium text-foreground transition-colors hover:bg-white/85 disabled:opacity-70"
          >
            {status === 'sending' ? 'Sending...' : 'Send message'}
          </button>
          <p role="status" className="min-h-6">
            {status === 'sent' && 'Your message has been sent. I’ll get back to you soon.'}
            {status === 'failed' && `Your message didn’t send. Try again, or email me at ${EMAIL}.`}
          </p>
        </form>
      </div>

      <footer className="wrap mt-16 lg:mt-24">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-white/25 py-8 text-white/85">
          <p>© 2026 Vatsal Agrawal</p>
          <div className="flex gap-8">
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="underline-offset-[6px] hover:underline">
              GitHub
            </a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="underline-offset-[6px] hover:underline">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default Contact;
