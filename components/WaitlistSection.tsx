"use client";

import { FormEvent, useState } from "react";
import { CampCard } from "@/components/CampCard";
import { capturePostHogEvent, readWaitlistPlacement } from "@/lib/posthog";

type FormStatus = "idle" | "submitting" | "success" | "error";

export function WaitlistSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validate = () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setEmailError("Email is required.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Enter a valid email address.");
      return false;
    }
    setEmailError(null);
    return true;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!validate()) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim(),
          phone: phone.trim() || undefined,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(data?.error || "Failed to join waitlist");
      }

      // Zero-PII conversion: no email/name/phone/form text.
      const sourcePlacement = readWaitlistPlacement();
      capturePostHogEvent(
        "waitlist_submitted",
        sourcePlacement ? { source_placement: sourcePlacement } : undefined
      );
      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  };

  return (
    <section
      className="ss-section waitlist"
      id="waitlist"
      aria-labelledby="waitlist-heading"
    >
      <div className="ss-wrap">
        <div className="waitlist-grid">
          <div>
            <h2 id="waitlist-heading" className="ss-display">
              Be first when the next summit opens
            </h2>
            <p className="ss-lead">
              The 2026 Summit is complete. Leave your email and you’ll hear
              when registration opens. Add a phone number only if you want texts.
            </p>
          {status === "success" ? (
            <div
              className="waitlist-success"
              role="status"
              aria-live="polite"
              data-testid="waitlist-success"
            >
              You’re on the list. We’ll reach out when the next Summit opens.
              Now go make your card.
            </div>
          ) : (
            <form
              className="waitlist-form"
              aria-label="Next Summit waitlist"
              onSubmit={onSubmit}
              noValidate
            >
              <div className="ss-field">
                <label htmlFor="wl-name">
                  Name <span className="opt">(optional)</span>
                </label>
                <input
                  id="wl-name"
                  name="name"
                  autoComplete="name"
                  placeholder="Parent or athlete name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={status === "submitting"}
                />
              </div>

              <div className="ss-field">
                <label htmlFor="wl-email">Email</label>
                <input
                  id="wl-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  required
                  value={email}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? "wl-email-error" : undefined}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  disabled={status === "submitting"}
                />
                {emailError ? (
                  <p
                    id="wl-email-error"
                    className="ss-field-error"
                    role="alert"
                  >
                    {emailError}
                  </p>
                ) : null}
              </div>

              <div className="ss-field">
                <label htmlFor="wl-phone">
                  Phone <span className="opt">(optional)</span>
                </label>
                <input
                  id="wl-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="For SMS updates"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  disabled={status === "submitting"}
                />
              </div>

              <button
                className="ss-btn ss-btn-primary"
                type="submit"
                disabled={status === "submitting"}
              >
                {status === "submitting" ? "Submitting…" : "Notify Me"}
              </button>

              <p className="ss-form-note">
                We&apos;ll only use your details to share Next Summit updates.
              </p>

              {status === "error" && errorMessage ? (
                <div
                  className="waitlist-error-banner"
                  role="alert"
                  data-testid="waitlist-error"
                >
                  {errorMessage}
                </div>
              ) : null}
            </form>
          )}
          </div>
          <CampCard />
        </div>
      </div>
    </section>
  );
}
