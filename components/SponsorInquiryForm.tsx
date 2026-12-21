"use client";

import { FormEvent, useState } from "react";
import { capturePostHogEvent } from "@/lib/posthog";

type FormStatus = "idle" | "submitting" | "success" | "error";

const TIER_OPTIONS = [
  { value: "platinum", label: "Platinum · $250" },
  { value: "gold", label: "Gold · $150" },
  { value: "silver", label: "Silver · $100" },
  { value: "bronze", label: "Bronze · $50" },
  { value: "friend", label: "Friend · $25" },
  { value: "inkind", label: "In-kind / other" },
] as const;

const TIER_LABELS: Record<string, string> = {
  platinum: "Platinum · $250",
  gold: "Gold · $150",
  silver: "Silver · $100",
  bronze: "Bronze · $50",
  friend: "Friend · $25",
  inkind: "In-kind / other",
};

export function SponsorInquiryForm() {
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [tier, setTier] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validate = () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Name is required.";
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = "Enter a valid email address.";
    }
    if (!message.trim()) next.message = "Message is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");

    const messageParts = [message.trim()];
    if (organization.trim()) {
      messageParts.unshift(`Organization: ${organization.trim()}`);
    }
    if (tier) {
      messageParts.unshift(`Level of interest: ${TIER_LABELS[tier] || tier}`);
    }

    try {
      const response = await fetch("/api/sponsor-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: messageParts.join("\n\n"),
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(data?.error || "Failed to send inquiry");
      }

      // Zero-PII conversion: optional non-PII tier only (no email/name/message).
      capturePostHogEvent(
        "sponsor_inquiry_submitted",
        tier ? { tier } : undefined
      );
      setStatus("success");
      setName("");
      setOrganization("");
      setEmail("");
      setTier("");
      setMessage("");
      setErrors({});
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  };

  if (status === "success") {
    return (
      <div
        className="sp-inq-success"
        role="status"
        aria-live="polite"
        data-testid="sponsor-inquiry-success"
      >
        <h3>Message sent</h3>
        <p>Clifford Story, III will be in touch soon about your sponsorship.</p>
      </div>
    );
  }

  return (
    <form
      className="sp-inq-form"
      aria-label="Sponsor inquiry"
      onSubmit={onSubmit}
      noValidate
      data-testid="sponsor-inquiry-form"
    >
      <div className="ss-field">
        <label htmlFor="sp-name">Name</label>
        <input
          id="sp-name"
          name="name"
          autoComplete="name"
          required
          value={name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "sp-name-error" : undefined}
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          disabled={status === "submitting"}
        />
        {errors.name ? (
          <p id="sp-name-error" className="ss-field-error" role="alert">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="ss-field">
        <label htmlFor="sp-org">
          Business or organization <span className="opt">(optional)</span>
        </label>
        <input
          id="sp-org"
          name="organization"
          autoComplete="organization"
          value={organization}
          onChange={(event) => setOrganization(event.target.value)}
          disabled={status === "submitting"}
        />
      </div>

      <div className="ss-field">
        <label htmlFor="sp-email">Email</label>
        <input
          id="sp-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "sp-email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          disabled={status === "submitting"}
        />
        {errors.email ? (
          <p id="sp-email-error" className="ss-field-error" role="alert">
            {errors.email}
          </p>
        ) : null}
      </div>

      <fieldset className="ss-field">
        <legend className="label" style={{ marginBottom: 8 }}>
          Level of interest <span className="opt">(optional)</span>
        </legend>
        <div className="ss-pills" role="radiogroup" aria-label="Level of interest">
          {TIER_OPTIONS.map((option) => (
            <label key={option.value} className="ss-pill">
              <input
                type="radio"
                name="tier"
                value={option.value}
                checked={tier === option.value}
                onChange={() => setTier(option.value)}
                disabled={status === "submitting"}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ss-field">
        <label htmlFor="sp-msg">Message</label>
        <textarea
          id="sp-msg"
          name="message"
          required
          placeholder="Tell us how you'd like to support the Next Summit"
          value={message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "sp-msg-error" : undefined}
          onChange={(event) => {
            setMessage(event.target.value);
            if (errors.message)
              setErrors((prev) => ({ ...prev, message: undefined }));
          }}
          disabled={status === "submitting"}
        />
        {errors.message ? (
          <p id="sp-msg-error" className="ss-field-error" role="alert">
            {errors.message}
          </p>
        ) : null}
      </div>

      <button
        className="ss-btn ss-btn-primary"
        type="submit"
        disabled={status === "submitting"}
        data-testid="sponsor-inquiry-submit"
      >
        {status === "submitting" ? "Sending…" : "Send Message"}
      </button>

      <p className="ss-form-note">
        We&apos;ll only use your details to respond to your sponsorship inquiry.
      </p>

      {status === "error" && errorMessage ? (
        <p className="sp-inq-error" role="alert" data-testid="sponsor-inquiry-error">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
