// profile.test.tsx — Tests for profile-related frontend components.

import { render, screen } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { ProfileCompletion } from '../components/profile/ProfileCompletion';

describe('ProfileCompletion component', () => {
  test('renders the percentage correctly', () => {
    render(<ProfileCompletion percentage={65} />);
    expect(screen.getByText('65%')).toBeInTheDocument();
  });

  test('clamps values above 100 to 100', () => {
    render(<ProfileCompletion percentage={150} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('clamps values below 0 to 0', () => {
    render(<ProfileCompletion percentage={-10} />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  test('shows prompt text when completion is below 60%', () => {
    render(<ProfileCompletion percentage={40} />);
    expect(screen.getByText(/complete your profile/i)).toBeInTheDocument();
  });

  test('does not show prompt text when completion is 60% or above', () => {
    render(<ProfileCompletion percentage={75} />);
    expect(screen.queryByText(/complete your profile/i)).not.toBeInTheDocument();
  });

  test('renders progress bar with correct aria attributes', () => {
    render(<ProfileCompletion percentage={50} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '50');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  test('hides label when showLabel is false', () => {
    render(<ProfileCompletion percentage={50} showLabel={false} />);
    expect(screen.queryByText('Profile completion')).not.toBeInTheDocument();
  });
});
