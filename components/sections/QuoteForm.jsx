'use client';

import { useState } from 'react';

export default function QuoteForm() {
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next = {};
    ['fullName', 'email', 'phone', 'projectType', 'location', 'budget', 'timeline', 'message']
      .forEach((name) => {
        if (!String(data.get(name) || '').trim()) next[name] = 'This field is required.';
      });
    if (data.get('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get('email')))) {
      next.email = 'Enter a valid email address.';
    }
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setSuccess(true);
      form.reset();
    }
  };

  return (
    <main className="quotePage">
      <section className="quoteIntro">
        <h1>Tell us about<br />your home.</h1>
        <p>Share the basics below. We’ll prepare a clear first conversation around your site, priorities and budget.</p>
      </section>
      <form className="quoteForm" onSubmit={submit} noValidate>
        <Field label="Full name" name="fullName" error={errors.fullName} />
        <Field label="Email" name="email" type="email" error={errors.email} />
        <Field label="Phone" name="phone" type="tel" error={errors.phone} />
        <Select label="Project type" name="projectType" options={['Villa', 'Restoration', 'Commercial']} error={errors.projectType} />
        <Field label="Plot location" name="location" error={errors.location} />
        <Select label="Approximate budget" name="budget" options={['€500k–€1m', '€1m–€2m', '€2m–€5m', '€5m+']} error={errors.budget} />
        <Field label="Timeline" name="timeline" error={errors.timeline} />
        <label>Message<textarea name="message" rows="5" aria-invalid={Boolean(errors.message)} />{errors.message && <span>{errors.message}</span>}</label>
        <button type="submit">Send request</button>
        {success && <p className="success" role="status">Thank you. Your request has been recorded for this demo.</p>}
      </form>
    </main>
  );
}

function Field({ label, name, type = 'text', error }) {
  return <label>{label}<input name={name} type={type} aria-invalid={Boolean(error)} />{error && <span>{error}</span>}</label>;
}

function Select({ label, name, options, error }) {
  return <label>{label}<select name={name} defaultValue="" aria-invalid={Boolean(error)}><option value="" disabled>Select one</option>{options.map((option) => <option key={option}>{option}</option>)}</select>{error && <span>{error}</span>}</label>;
}
