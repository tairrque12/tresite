"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { capturePostHogEvent } from "@/lib/posthog";

type FormStatus = "idle" | "submitting" | "success" | "error";

type Role = "parent" | "athlete" | "coach";
type Focus = "qb" | "wr" | "leadership" | "mentorship";
type Format = "inperson" | "virtual" | "travel" | "";

type SubmittedSummary = {
  name: string;
  email: string;
  role: Role;
  focus: Focus;
  format: Format;
};

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "parent", label: "Parent" },
  { value: "athlete", label: "Athlete" },
  { value: "coach", label: "Coach / Team / School" },
];

const FOCUS_OPTIONS: { value: Focus; label: string }[] = [
  { value: "qb", label: "QB Development" },
  { value: "wr", label: "WR Training" },
  { value: "leadership", label: "Leadership & Life" },
  { value: "mentorship", label: "Mentorship" },
];

const FORMAT_OPTIONS: { value: Exclude<Format, "">; label: string }[] = [
  { value: "inperson", label: "In-person · Lanett, AL" },
  { value: "virtual", label: "Virtual · Zoom" },
  { value: "travel", label: "Travel to us" },
];

const ROLE_LABELS: Record<Role, string> = {
  parent: "Parent",
  athlete: "Athlete",
  coach: "Coach / Team / School",
};

const FOCUS_LABELS: Record<Focus, string> = {
  qb: "QB Development",
  wr: "WR Training",
  leadership: "Leadership & Life",
  mentorship: "Mentorship",
};

const FORMAT_LABELS: Record<Exclude<Format, "">, string> = {
  inperson: "In-person · Lanett, AL",
  virtual: "Virtual · Zoom",
  travel: "Travel to us",
};

/** Maps compact UI fields onto the existing POST /api/book payload shape. */
export function buildBookApiPayload(input: {
  name: string;
  email: string;
  phone: string;
  role: Role;
  focus: Focus;
  format: Format;
  goal: string;
  sms: boolean;
}) {
  const parts = input.name.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Athlete";
  const lastName = parts.length > 1 ? parts.slice(1).join(" ") : "—";

  const bookingType =
    input.role === "coach" ? "school" : ("individual" as const);

  const positions =
    input.focus === "qb"
      ? ["qb"]
      : input.focus === "wr"
        ? ["wr"]
        : ["na"];

  const sessionFormat =
    input.format === "virtual"
      ? "virtual"
      : input.format === "travel"
        ? "travel"
        : "in-person";

  const goalLines = [
    `Requester role: ${ROLE_LABELS[input.role]}`,
    `Focus: ${FOCUS_LABELS[input.focus]}`,
    input.format
      ? `Preferred format: ${FORMAT_LABELS[input.format]}`
      : null,
    input.goal.trim() ? `Goal: ${input.goal.trim()}` : null,
    input.sms ? "SMS updates: opted in" : null,
  ].filter(Boolean) as string[];

  return {
    firstName,
    lastName,
    email: input.email.trim(),
    phone: input.phone.trim() || "Not provided",
    bookingType,
    ageRange: "na",
    skillLevel: "na",
    positions,
    sessionFormat,
    preferredDate: "To be scheduled",
    sessionGoals: goalLines.join("\n"),
    howHeard: "website",
  };
}

export function BookConsultationForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<Role>("parent");
  const [focus, setFocus] = useState<Focus>("qb");
  const [format, setFormat] = useState<Format>("");
  const [goal, setGoal] = useState("");
  const [sms, setSms] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
  }>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [summary, setSummary] = useState<SubmittedSummary | null>(null);
  const started = useRef(false);

  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    // Flow start on first interaction — zero PII.
    capturePostHogEvent("consultation_started");
  };

  const validate = () => {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Name is required.";
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = "Enter a valid email address.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    markStarted();

    if (!validate()) {
      setStatus("idle");
      return;
    }

    setStatus("submitting");

    const payload = buildBookApiPayload({
      name,
      email,
      phone,
      role,
      focus,
      format,
      goal,
      sms,
    });

    try {
      const response = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(data?.error || "Failed to submit request");
      }

      // Zero-PII conversion: no email/name/phone/goal text.
      capturePostHogEvent("consultation_booked", {
        role,
        focus,
        ...(format ? { format } : {}),
      });
      setSummary({
        name: name.trim(),
        email: email.trim(),
        role,
        focus,
        format,
      });
      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setRole("parent");
      setFocus("qb");
      setFormat("");
      setGoal("");
      setSms(false);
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

  if (status === "success" && summary) {
    return (
      <div
        className="book-form-success"
        role="status"
        aria-live="polite"
        data-testid="book-success"
      >
        <h2>Request sent!</h2>
        <p>
          Clifford Story, III will reach out within 24 hours to confirm your
          session.
        </p>
        <div className="book-summary">
          <p>
            <strong>Name:</strong> {summary.name}
          </p>
          <p>
            <strong>Email:</strong> {summary.email}
          </p>
          <p>
            <strong>Role:</strong> {ROLE_LABELS[summary.role]}
          </p>
          <p>
            <strong>Focus:</strong> {FOCUS_LABELS[summary.focus]}
          </p>
          {summary.format ? (
            <p>
              <strong>Format:</strong> {FORMAT_LABELS[summary.format]}
            </p>
          ) : null}
          <Link href="/">Back to Home →</Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className="book-form"
      aria-label="Consultation request"
      onSubmit={onSubmit}
      onFocusCapture={markStarted}
      onChangeCapture={markStarted}
      noValidate
      data-testid="book-form"
    >
      <h2>Request your consultation</h2>
      <p className="sub">
        Fields marked <span className="req">*</span> are required.
      </p>

      <div className="ss-field">
        <label htmlFor="bk-name">
          Athlete or parent name <span className="req">*</span>
        </label>
        <input
          id="bk-name"
          name="name"
          autoComplete="name"
          required
          value={name}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "bk-name-error" : undefined}
          onChange={(event) => {
            setName(event.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          disabled={status === "submitting"}
        />
        {errors.name ? (
          <p id="bk-name-error" className="ss-field-error" role="alert">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="ss-field">
        <label htmlFor="bk-email">
          Email <span className="req">*</span>
        </label>
        <input
          id="bk-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "bk-email-error" : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email)
              setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          disabled={status === "submitting"}
        />
        {errors.email ? (
          <p id="bk-email-error" className="ss-field-error" role="alert">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="ss-field">
        <label htmlFor="bk-phone">
          Phone <span className="opt">(optional)</span>
        </label>
        <input
          id="bk-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="xxx-xxx-xxxx"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          disabled={status === "submitting"}
        />
      </div>

      <fieldset className="ss-field">
        <legend className="label">I am a…</legend>
        <div className="ss-pills" role="radiogroup" aria-label="I am a">
          {ROLE_OPTIONS.map((option) => (
            <label key={option.value} className="ss-pill">
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={role === option.value}
                onChange={() => setRole(option.value)}
                disabled={status === "submitting"}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="ss-field">
        <legend className="label">Focus</legend>
        <div className="ss-pills" role="radiogroup" aria-label="Focus">
          {FOCUS_OPTIONS.map((option) => (
            <label key={option.value} className="ss-pill">
              <input
                type="radio"
                name="focus"
                value={option.value}
                checked={focus === option.value}
                onChange={() => setFocus(option.value)}
                disabled={status === "submitting"}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="ss-field">
        <legend className="label">
          Preferred format <span className="opt">(optional)</span>
        </legend>
        <div
          className="ss-pills"
          role="radiogroup"
          aria-label="Preferred format"
        >
          {FORMAT_OPTIONS.map((option) => (
            <label key={option.value} className="ss-pill">
              <input
                type="radio"
                name="format"
                value={option.value}
                checked={format === option.value}
                onChange={() => setFormat(option.value)}
                disabled={status === "submitting"}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="ss-field">
        <label htmlFor="bk-goal">
          Goal <span className="opt">(optional)</span>
        </label>
        <textarea
          id="bk-goal"
          name="goal"
          placeholder="What would you like to work on?"
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          disabled={status === "submitting"}
        />
        <p className="hint">
          A sentence or two is plenty — you&apos;ll talk through the details
          with Clifford.
        </p>
      </div>

      <label className="ss-check">
        <input
          type="checkbox"
          name="sms"
          data-testid="sms-consent-book"
          checked={sms}
          onChange={(event) => setSms(event.target.checked)}
          disabled={status === "submitting"}
        />
        <span className="check-text">
          I agree to receive SMS updates from Story&apos;s Signal Caller
          Summit. Msg &amp; data rates may apply. Reply STOP to unsubscribe.
        </span>
      </label>

      <button
        className="ss-btn ss-btn-primary"
        type="submit"
        disabled={status === "submitting"}
        data-testid="submit-book"
      >
        {status === "submitting" ? "Submitting…" : "Request Consultation"}
      </button>

      <p className="ss-form-note">
        Clifford Story, III will respond within 24 hours to confirm your session
        and discuss pricing.
      </p>

      {status === "error" && errorMessage ? (
        <p className="ss-field-error" role="alert" data-testid="book-error">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
