/**
 * API Client for Connectivity Module.
 * Uses NKZClient from @nekazari/sdk for automatic auth headers and tenant context.
 */

import { useMemo, useRef } from 'react';
import { NKZClient, useAuth } from '@nekazari/sdk';
import { API_ORIGIN } from './apiOrigin';

/**
 * The client keeps the same identity while the organisation does not change, so
 * effects that depend on it run once. useAuth hands out a new getToken on every
 * render; it is read through a ref so the latest one is always used.
 */
export function useModuleApi() {
  const { getToken, tenantId } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  return useMemo(() => {
    const client = new NKZClient({
      baseUrl: `${API_ORIGIN}/api/connectivity`,
      getToken: () => getTokenRef.current(),
      getTenantId: () => tenantId,
    });

    return {
      // Profile endpoints
      listProfiles: (params?: { sdm_entity_type?: string; offset?: number; limit?: number }) =>
        client.get('/profiles', params),
      getProfile: (id: string) => client.get(`/profiles/${encodeURIComponent(id)}`),
      createProfile: (profile: Record<string, unknown>) => client.post('/profiles', profile),
      updateProfile: (id: string, profile: Record<string, unknown>) =>
        client.put(`/profiles/${encodeURIComponent(id)}`, profile),
      deleteProfile: (id: string) => client.delete(`/profiles/${encodeURIComponent(id)}`),
      getSdmSchemas: () => client.get('/profiles/schemas/sdm-types'),
    };
  }, [tenantId]);
}
