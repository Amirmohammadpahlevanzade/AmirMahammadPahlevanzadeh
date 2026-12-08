import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitContactForm } from '@/lib/contact';

describe('submitContactForm', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('returns validation fieldErrors without calling fetch when input is invalid', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const result = await submitContactForm({
      name: 'A',
      email: 'not-an-email',
      message: 'short',
    });

    expect(result.ok).toBe(false);
    expect(result.fieldErrors?.name).toBeTruthy();
    expect(result.fieldErrors?.email).toBeTruthy();
    expect(result.fieldErrors?.message).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('resolves ok:true in stub mode when VITE_CONTACT_ENDPOINT is unset', async () => {
    vi.stubEnv('VITE_CONTACT_ENDPOINT', '');

    const result = await submitContactForm({
      name: 'Amir Test',
      email: 'amir@example.com',
      message: 'Testing the portfolio contact form submission.',
    });

    expect(result).toEqual({ ok: true });
  });

  it('POSTs JSON to VITE_CONTACT_ENDPOINT and returns ok:true on 2xx response', async () => {
    vi.stubEnv('VITE_CONTACT_ENDPOINT', 'https://example.com/contact');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const result = await submitContactForm({
      name: 'Amir Test',
      email: 'amir@example.com',
      message: 'Testing configured contact endpoint delivery.',
    });

    expect(result).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://example.com/contact',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
      })
    );
  });

  it('returns ok:false with an error message when endpoint responds with HTTP 500', async () => {
    vi.stubEnv('VITE_CONTACT_ENDPOINT', 'https://example.com/contact');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Server error', { status: 500 })
    );

    const result = await submitContactForm({
      name: 'Amir Test',
      email: 'amir@example.com',
      message: 'Testing server error response handling.',
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBeTruthy();
  });

  it('returns ok:false with an error message when fetch rejects', async () => {
    vi.stubEnv('VITE_CONTACT_ENDPOINT', 'https://example.com/contact');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'));

    const result = await submitContactForm({
      name: 'Amir Test',
      email: 'amir@example.com',
      message: 'Testing network error handling.',
    });

    expect(result.ok).toBe(false);
    expect(result.message).toBeTruthy();
  });
});
