import {
  contactFormSchema,
  type ContactActionResult,
  type ContactFormValues,
} from '@/lib/contact-schema';

/**
 * Client-side contact form submission handler.
 * Validates fields with Zod and either POSTs JSON to `VITE_CONTACT_ENDPOINT`
 * (when configured) or simulates submission locally.
 */
export async function submitContactForm(
  rawValues: ContactFormValues
): Promise<ContactActionResult> {
  const parsed = contactFormSchema.safeParse(rawValues);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContactFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (
        (field === 'name' || field === 'email' || field === 'message') &&
        !fieldErrors[field]
      ) {
        fieldErrors[field] = issue.message;
      }
    }

    return {
      ok: false,
      message: 'Please review the highlighted fields and try again.',
      fieldErrors,
    };
  }

  const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim();

  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        return {
          ok: false,
          message:
            'Unable to deliver your message right now. Please try again later.',
        };
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        message:
          'A network error occurred while submitting the form. Please try again.',
      };
    }
  }

  // Brief simulated latency when no external contact endpoint is configured
  await new Promise((resolve) => setTimeout(resolve, 250));

  return { ok: true };
}
