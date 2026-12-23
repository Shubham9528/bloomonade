export const PR_SOCIAL_PLATFORMS = [
  'Instagram',
  'YouTube',
  'X (Twitter)',
  'LinkedIn',
  'Blog / Newsletter',
] as const;

export const PR_AUDIENCE_TIERS = [
  '1K – 10K (Nano)',
  '10K – 50K (Micro)',
  '50K – 250K (Mid-Tier)',
  '250K+ (Macro)',
] as const;

export type PrSocialPlatform = (typeof PR_SOCIAL_PLATFORMS)[number];
export type PrAudienceTier = (typeof PR_AUDIENCE_TIERS)[number];

export interface PrApplicationInput {
  fullName: string;
  email: string;
  contactNo: string;
  platform: PrSocialPlatform;
  handle: string;
  audienceTier: PrAudienceTier;
  city: string;
  preferredFlavour: string;
  note?: string;
}

export interface PrApplicationValidation {
  valid: boolean;
  error?: string;
}

export interface PrSubmissionSummary {
  referenceId: string;
  fullName: string;
  contactNo: string;
  normalizedHandle: string;
  platform: PrSocialPlatform;
  preferredFlavour: string;
  city: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeCreatorHandle(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const withoutLeadingAt = trimmed.replace(/^@+/, '');
  return withoutLeadingAt ? `@${withoutLeadingAt}` : '';
}

export function validatePrApplication(
  input: PrApplicationInput
): PrApplicationValidation {
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    return {
      valid: false,
      error: 'Please enter your full name.',
    };
  }

  if (!EMAIL_PATTERN.test(input.email.trim())) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
    };
  }

  const normalizedHandle = normalizeCreatorHandle(input.handle);
  if (!normalizedHandle || normalizedHandle.length < 3) {
    return {
      valid: false,
      error: 'Please enter your social handle or profile link.',
    };
  }

  if (!input.city.trim() || input.city.trim().length < 2) {
    return {
      valid: false,
      error: 'Please enter your location for PR delivery.',
    };
  }

  const phoneDigits = input.contactNo.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    return {
      valid: false,
      error: 'Please enter a valid contact number (at least 10 digits).',
    };
  }

  return { valid: true };
}

export function buildPrSubmissionSummary(
  input: PrApplicationInput
): PrSubmissionSummary {
  const normalizedHandle = normalizeCreatorHandle(input.handle);
  const seed = `${input.fullName.trim().toLowerCase()}|${input.email
    .trim()
    .toLowerCase()}|${normalizedHandle.toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 900000;
  }
  const suffix = String(hash + 100000).slice(0, 6);

  return {
    referenceId: `BLM-PR-${suffix}`,
    fullName: input.fullName.trim(),
    contactNo: input.contactNo.trim(),
    normalizedHandle,
    platform: input.platform,
    preferredFlavour: input.preferredFlavour,
    city: input.city.trim(),
  };
}
