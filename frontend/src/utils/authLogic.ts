export type AuthMode = 'login' | 'signup' | 'forgot';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthValidationInput {
  mode: AuthMode;
  name: string;
  email: string;
  password: string;
}

export interface AuthValidationResult {
  valid: boolean;
  error?: string;
  fieldErrors?: Partial<Record<'name' | 'email' | 'password', string>>;
}

export function validateAuthForm(
  mode: AuthMode,
  formData: { name?: string; email: string; password: string }
): AuthValidationResult {
  const fieldErrors: Partial<Record<'name' | 'email' | 'password', string>> = {};

  if (mode === 'signup' && (formData.name ?? '').trim().length < 2) {
    fieldErrors.name = 'Please enter your full name (at least 2 characters).';
  }

  const trimmedEmail = formData.email.trim();
  if (!trimmedEmail) {
    fieldErrors.email = 'Please enter your email address.';
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
  }

  if ((mode === 'login' || mode === 'signup') && (!formData.password || formData.password.length < 6)) {
    fieldErrors.password = 'Password must be at least 6 characters long.';
  }

  const valid = Object.values(fieldErrors).every((value) => !value);
  const error = valid
    ? undefined
    : Object.values(fieldErrors).find((value) => value) ?? undefined;
  return { valid, error, fieldErrors: valid ? undefined : fieldErrors };
}

export function deriveDisplayName(email: string, providedName?: string): string {
  const cleanName = providedName?.trim();
  if (cleanName && cleanName.length >= 2) {
    return cleanName;
  }
  const localPart = email.split('@')[0]?.trim() || 'Member';
  const formatted = localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
  return formatted || 'Member';
}
