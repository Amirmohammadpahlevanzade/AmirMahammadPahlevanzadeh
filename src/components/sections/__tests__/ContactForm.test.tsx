import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ContactForm } from '@/components/sections/ContactForm';
import { siteConfig } from '@/content/site';
import * as contactModule from '@/lib/contact';

describe('ContactForm', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('displays validation errors when submitted empty', async () => {
    render(<ContactForm labels={siteConfig.contact.form} />);

    fireEvent.click(
      screen.getByRole('button', { name: siteConfig.contact.form.submitLabel })
    );

    await waitFor(() => {
      expect(
        screen.getByText('Please enter your name (at least 2 characters).')
      ).toBeInTheDocument();
    });
  });

  it('submits valid values, shows success state, and allows reset', async () => {
    vi.spyOn(contactModule, 'submitContactForm').mockResolvedValue({ ok: true });

    render(<ContactForm labels={siteConfig.contact.form} />);

    fireEvent.change(screen.getByLabelText(siteConfig.contact.form.nameLabel), {
      target: { value: 'Amir Test' },
    });
    fireEvent.change(screen.getByLabelText(siteConfig.contact.form.emailLabel), {
      target: { value: 'amir@example.com' },
    });
    fireEvent.change(
      screen.getByLabelText(siteConfig.contact.form.messageLabel),
      {
        target: { value: 'Hello, checking the React contact form flow.' },
      }
    );

    fireEvent.click(
      screen.getByRole('button', { name: siteConfig.contact.form.submitLabel })
    );

    await waitFor(() => {
      expect(
        screen.getByText(siteConfig.contact.form.successTitle)
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: siteConfig.contact.form.resetButtonLabel,
      })
    );

    expect(
      screen.getByLabelText(siteConfig.contact.form.nameLabel)
    ).toHaveValue('');
  });

  it('shows error alert and preserves entered values when submission fails', async () => {
    vi.spyOn(contactModule, 'submitContactForm').mockResolvedValue({
      ok: false,
      message: 'Backend unavailable',
    });

    render(<ContactForm labels={siteConfig.contact.form} />);

    const nameInput = screen.getByLabelText(siteConfig.contact.form.nameLabel);
    const emailInput = screen.getByLabelText(siteConfig.contact.form.emailLabel);
    const messageInput = screen.getByLabelText(
      siteConfig.contact.form.messageLabel
    );

    fireEvent.change(nameInput, { target: { value: 'Amir Test' } });
    fireEvent.change(emailInput, { target: { value: 'amir@example.com' } });
    fireEvent.change(messageInput, {
      target: { value: 'Checking that error handling keeps my text.' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: siteConfig.contact.form.submitLabel })
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Backend unavailable');
    });

    expect(nameInput).toHaveValue('Amir Test');
    expect(emailInput).toHaveValue('amir@example.com');
    expect(messageInput).toHaveValue(
      'Checking that error handling keeps my text.'
    );
  });

  it('emits activity state transitions via optional onActivityChange callback', async () => {
    vi.spyOn(contactModule, 'submitContactForm').mockResolvedValue({ ok: true });
    const onActivityChange = vi.fn();

    render(
      <ContactForm
        labels={siteConfig.contact.form}
        onActivityChange={onActivityChange}
      />
    );

    const nameInput = screen.getByLabelText(siteConfig.contact.form.nameLabel);
    fireEvent.focus(nameInput);
    fireEvent.change(nameInput, { target: { value: 'Amir Test' } });
    fireEvent.change(
      screen.getByLabelText(siteConfig.contact.form.emailLabel),
      { target: { value: 'amir@example.com' } }
    );
    fireEvent.change(
      screen.getByLabelText(siteConfig.contact.form.messageLabel),
      { target: { value: 'Checking live signal activity transitions.' } }
    );

    expect(onActivityChange).toHaveBeenCalledWith('typing');

    fireEvent.click(
      screen.getByRole('button', { name: siteConfig.contact.form.submitLabel })
    );

    await waitFor(() => {
      expect(onActivityChange).toHaveBeenCalledWith('submitting');
      expect(onActivityChange).toHaveBeenCalledWith('success');
    });
  });

  it('stretches the form card and message textarea container to fill column height', () => {
    const { container } = render(
      <ContactForm labels={siteConfig.contact.form} />
    );

    const form = container.querySelector('form');
    expect(form).toHaveClass('flex', 'h-full', 'flex-col');

    const messageTextarea = screen.getByLabelText(
      siteConfig.contact.form.messageLabel
    );
    expect(messageTextarea).toHaveClass('flex-1');
    expect(messageTextarea.parentElement).toHaveClass('flex', 'flex-1', 'flex-col');
  });
});
