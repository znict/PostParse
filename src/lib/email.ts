import { Resend } from "resend";

export class EmailUnavailableError extends Error {
  constructor(message = "Email is not configured.") {
    super(message);
    this.name = "EmailUnavailableError";
  }
}

type EmailInput = {
  to: string;
  subject: string;
  text: string;
};

export async function sendEmail({ to, subject, text }: EmailInput) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) throw new EmailUnavailableError();

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({ from, to, subject, text });
  if (error) throw new EmailUnavailableError("Email delivery failed.");
}

export function receiptEmail(periodEnd: Date | null) {
  const period = periodEnd
    ? periodEnd.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      })
    : "the date shown in the Stripe Customer Portal";

  return {
    subject: "Your PostParse Pro receipt",
    text: [
      "Thanks for subscribing to PostParse Pro.",
      "",
      "Plan: PostParse Pro",
      "Price: $4.99 per month",
      `Current period ends: ${period}`,
      "",
      "Manage or cancel your subscription from your dashboard.",
      "PostParse never stores your card details.",
      "",
      "PostParse is not legal, medical, or tax advice.",
    ].join("\n"),
  };
}

export function reminderEmail({
  name,
  title,
  date,
  daysLeft,
  analysisId,
  appUrl,
}: {
  name: string | null;
  title: string;
  date: string;
  daysLeft: number;
  analysisId: string;
  appUrl: string;
}) {
  return {
    subject: `Deadline reminder: ${title}`,
    text: [
      `Hi ${name || "there"},`,
      "",
      `A deadline on "${title}" is coming up on ${date}.`,
      `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left.`,
      "",
      `Open your analysis: ${appUrl}/app/analysis/${analysisId}`,
      "",
      "Check your original letter before you pay or respond.",
      "",
      "PostParse is not legal, medical, or tax advice.",
    ].join("\n"),
  };
}

export function mobileMagicLinkEmail({
  url,
  minutes,
}: {
  url: string;
  minutes: number;
}) {
  return {
    subject: "Your PostParse sign-in link",
    text: [
      "Hi there,",
      "",
      "Tap the link below to sign in to PostParse on your phone. It opens the app automatically.",
      "",
      url,
      "",
      `This link works once and expires in ${minutes} minutes.`,
      "If you didn't request it, you can ignore this email.",
      "",
      "PostParse is not legal, medical, or tax advice.",
    ].join("\n"),
  };
}
