import { z } from 'zod';

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be 160 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message (at least 10 characters).')
    .max(2000, 'Message must be 2,000 characters or fewer.'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export interface ContactActionResult {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<keyof ContactFormValues, string>>;
}
