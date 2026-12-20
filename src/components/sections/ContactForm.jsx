import { useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Send } from 'lucide-react'
import { PROFILE } from '../../data/profile.js'
import { GlassPillButton } from '../glass/GlassPillButton.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateForm(values) {
  const errors = {}
  if (!values.name.trim()) {
    errors.name = 'Enter your name so I know who is reaching out.'
  }
  if (!values.email.trim()) {
    errors.email = 'Enter an email address where I can reply.'
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address (for example, you@company.com).'
  }
  if (!values.message.trim() || values.message.trim().length < 16) {
    errors.message = 'Share at least a short note (16+ characters) about your project or role.'
  }
  return errors
}

export function ContactForm() {
  const [values, setValues] = useState({
    name: '',
    email: '',
    topic: 'Software Development Engineer Role',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const summaryRef = useRef(null)
  const { sfx } = useSound()

  const handleChange = (field) => (event) => {
    const next = event.target.value
    setValues((prev) => ({ ...prev, [field]: next }))
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev }
        delete copy[field]
        return copy
      })
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validateForm(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      sfx.error()
      setSubmitted(false)
      window.requestAnimationFrame(() => {
        summaryRef.current?.focus()
      })
      return
    }

    setSubmitting(true)
    // Open mailto draft as a zero-backend fallback and confirm in UI
    const subject = encodeURIComponent(`[Portfolio] ${values.topic} — ${values.name.trim()}`)
    const body = encodeURIComponent(
      `Hi ${PROFILE.name},\n\n${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`
    )
    window.setTimeout(() => {
      sfx.success()
      setSubmitting(false)
      setSubmitted(true)
      window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
    }, 350)
  }

  const errorList = Object.entries(errors)

  if (submitted) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-start gap-4 rounded-2xl border border-[rgba(110,231,183,0.4)] bg-[#06120f]/90 p-6"
      >
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#6ee7b7]/15 text-[#6ee7b7]">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-lg font-semibold text-[#f5f7fa]">
            Message draft ready
          </h3>
          <p className="mt-1.5 text-sm leading-[1.6] text-[#cbd5e1]">
            Your email client should open with a pre-filled draft to{' '}
            <span className="font-mono text-[#93c5fd]">{PROFILE.email}</span>. You can also
            send another message below.
          </p>
        </div>
        <GlassPillButton
          variant="ghost"
          size="sm"
          onClick={() => {
            setSubmitted(false)
            setValues({ name: '', email: '', topic: 'Senior / Staff Role', message: '' })
          }}
        >
          Send another message
        </GlassPillButton>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* WCAG focusable error summary */}
      {errorList.length > 0 && (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="contact-error-summary-title"
          className="rounded-2xl border border-[rgba(252,165,165,0.5)] bg-[#1f0b10]/90 p-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#fca5a5]">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 id="contact-error-summary-title">
              Please fix {errorList.length === 1 ? '1 issue' : `${errorList.length} issues`} before sending
            </h3>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-[#fee2e2]">
            {errorList.map(([field, message]) => (
              <li key={field}>
                <a href={`#contact-${field}`} className="underline underline-offset-2 hover:text-white">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-[#e2e8f0]"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={handleChange('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            placeholder="Jordan Lee"
            className="glass-input min-h-[46px] w-full rounded-xl px-3.5 text-sm"
          />
          {errors.name && (
            <p id="contact-name-error" className="mt-1.5 text-xs text-[#fca5a5]">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-medium text-[#e2e8f0]"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange('email')}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            placeholder="jordan@company.com"
            className="glass-input min-h-[46px] w-full rounded-xl px-3.5 text-sm"
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-1.5 text-xs text-[#fca5a5]">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-topic"
          className="mb-1.5 block text-sm font-medium text-[#e2e8f0]"
        >
          Topic
        </label>
        <select
          id="contact-topic"
          name="topic"
          value={values.topic}
          onChange={handleChange('topic')}
          className="glass-input min-h-[46px] w-full rounded-xl px-3.5 text-sm"
        >
          <option value="Software Development Engineer Role" className="bg-[#0e0e11]">
            Software Development Engineer Role
          </option>
          <option value="Full-Stack / MERN Project" className="bg-[#0e0e11]">
            Full-Stack / MERN Project
          </option>
          <option value="Backend / AWS Collaboration" className="bg-[#0e0e11]">
            Backend / AWS Collaboration
          </option>
          <option value="General Hello" className="bg-[#0e0e11]">
            General Hello
          </option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-medium text-[#e2e8f0]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          value={values.message}
          onChange={handleChange('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          placeholder="Tell me about the team, system challenges, or timeline..."
          className="glass-input w-full resize-y rounded-xl px-3.5 py-3 text-sm leading-relaxed"
        />
        {errors.message && (
          <p id="contact-message-error" className="mt-1.5 text-xs text-[#fca5a5]">
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-2">
        <GlassPillButton
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full sm:w-auto"
          iconRight={<Send className="h-4 w-4" />}
        >
          {submitting ? 'Preparing draft…' : 'Send Message'}
        </GlassPillButton>
      </div>
    </form>
  )
}
