import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

afterEach(() => {
  vi.restoreAllMocks();
});

it('shows a fallback and logs an error when a child crashes', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  const user = userEvent.setup();

  render(
    <ErrorBoundary>
      <ErrorTrigger />
    </ErrorBoundary>,
  );

  await user.click(screen.getByRole('button', { name: 'Test Error Boundary' }));

  expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
  expect(consoleError).toHaveBeenCalled();
});
