import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { TiltCard3D } from '@/components/ui/TiltCard3D';

describe('TiltCard3D', () => {
  it('renders children, applies className, and handles pointer events safely in jsdom', () => {
    render(
      <TiltCard3D as="article" className="custom-tilt-card">
        <span>Card content</span>
      </TiltCard3D>
    );

    const card = screen.getByText('Card content').closest('article');
    expect(card).not.toBeNull();
    expect(card).toHaveClass('custom-tilt-card');

    if (card) {
      fireEvent.mouseMove(card, { clientX: 50, clientY: 40 });
      fireEvent.mouseLeave(card);
    }

    expect(screen.getByText('Card content')).toBeInTheDocument();
  });
});
