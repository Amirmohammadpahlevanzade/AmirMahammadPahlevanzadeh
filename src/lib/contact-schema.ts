import { z } from 'zod';

export interface ContactValidationMessages {
  nameMin: string;
  nameMax: string;
  emailInvalid: string;
  emailMax: string;
  messageMin: string;
  messageMax: string;
}

export const DEFAULT_CONTACT_VALIDATION_MESSAGES: ContactValidationMessages = {
  nameMin: 'Please enter your name (at least 2 characters).',
  nameMax: 'Name must be 100 characters or fewer.',
  emailInvalid: 'Please enter a valid email address.',
  emailMax: 'Email must be 160 characters or fewer.',
  messageMin: 'Please enter a message (at least 10 characters).',
  messageMax: 'Message must be 2,000 characters or fewer.',
};

export function createContactFormSchema(
  messages: ContactValidationMessages = DEFAULT_CONTACT_VALIDATION_MESSAGES
) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, messages.nameMin)
      .max(100, messages.nameMax),
    email: z
      .string()
      .trim()
      .email(messages.emailInvalid)
      .max(160, messages.emailMax),
    message: z
      .string()
      .trim()
      .min(10, messages.messageMin)
      .max(2000, messages.messageMax),
  });
}

export const contactFormSchema = createContactFormSchema();

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export interface ContactActionResult {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<keyof ContactFormValues, string>>;
}
