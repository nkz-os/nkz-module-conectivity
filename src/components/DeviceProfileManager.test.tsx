import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, cleanup } from '@testing-library/react';

const get = vi.fn();
// react-i18next keeps t stable across renders.
const t = (key: string) => key;

// The host hands out a new getToken function on every render, as the SDK's useAuth does.
vi.mock('@nekazari/sdk', () => ({
  useAuth: () => ({ isAuthenticated: true, tenantId: 'acme', getToken: () => 'token' }),
  useTranslation: () => ({ t }),
  NKZClient: class {
    get = get;
    post = vi.fn();
    put = vi.fn();
    delete = vi.fn();
  },
}));

vi.mock('@/hooks/useUIKit', () => ({
  useUIKit: () => ({
    Card: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    Button: ({ children, onClick }: { children?: React.ReactNode; onClick?: () => void }) => (
      <button type="button" onClick={onClick}>{children}</button>
    ),
  }),
}));

import { DeviceProfileManager } from './DeviceProfileManager';

// Lets pending requests and effects run. Stops early once the page has clearly
// asked more than once, so a request loop fails on the count, not on a timeout.
const settle = async () => {
  for (let i = 0; i < 10 && get.mock.calls.length <= 3; i++) {
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });
  }
};

describe('DeviceProfileManager', () => {
  beforeEach(() => {
    get.mockReset();
    // Answer on a later task, like the network, so each round of a loop shows up as one more call.
    get.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ items: [] }), 0)));
  });
  afterEach(() => cleanup());

  it('asks for the profile list once when the page opens, even if the host renders it again', async () => {
    const { rerender } = render(<DeviceProfileManager />);
    await settle();
    rerender(<DeviceProfileManager />);
    rerender(<DeviceProfileManager />);
    await settle();

    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith('/profiles', undefined);
  });
});
