export const CONTACT_TOPICS = [
  'Order & Delivery Support',
  'Wholesale & Cafes',
  'Events & Gifting',
  'Press & Collaborations',
  'General Question',
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface ContactFormInput {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

export interface ContactFormValidation {
  valid: boolean;
  error?: string;
}

export interface ContactSubmissionReceipt {
  referenceId: string;
  name: string;
  email: string;
  topic: ContactTopic;
  messagePreview: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(
  input: ContactFormInput
): ContactFormValidation {
  if (!input.name.trim() || input.name.trim().length < 2) {
    return {
      valid: false,
      error: 'Please enter your name.',
    };
  }

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
    };
  }

  const trimmedMessage = input.message.trim();
  if (!trimmedMessage || trimmedMessage.length < 10) {
    return {
      valid: false,
      error: 'Please write a short message (at least 10 characters).',
    };
  }

  return { valid: true };
}

export function buildContactReceipt(
  input: ContactFormInput
): ContactSubmissionReceipt {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanMessage = input.message.trim();
  const seed = `${cleanName.toLowerCase()}|${cleanEmail}|${input.topic}|${cleanMessage.slice(0, 40)}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
  }
  const suffix = String(hash + 100000).slice(0, 6);

  return {
    referenceId: `BLM-MSG-${suffix}`,
    name: cleanName,
    email: cleanEmail,
    topic: input.topic,
    messagePreview:
      cleanMessage.length > 90
        ? `${cleanMessage.slice(0, 87)}...`
        : cleanMessage,
  };
}
