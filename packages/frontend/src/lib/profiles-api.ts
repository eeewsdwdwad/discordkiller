import api from './api';
import {
  Profile,
  ProfileGroup,
  Fingerprint,
  PlatformPreset,
  ProfileStatus,
} from '@nexus/shared';

export interface ProfileListResponse {
  profiles: Profile[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ProfileQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ProfileStatus;
  groupId?: string;
  sortBy?: 'name' | 'createdAt' | 'lastUsed' | 'useCount';
  sortOrder?: 'asc' | 'desc';
}

export const profilesApi = {
  list: (params?: ProfileQueryParams) =>
    api.get<ProfileListResponse>('/profiles', { params }),

  get: (id: string) =>
    api.get<Profile>(`/profiles/${id}`),

  create: (data: any) =>
    api.post<Profile>('/profiles', data),

  update: (id: string, data: any) =>
    api.patch<Profile>(`/profiles/${id}`, data),

  delete: (id: string) =>
    api.delete(`/profiles/${id}`),

  clone: (id: string) =>
    api.post<Profile>(`/profiles/${id}/clone`),

  bulkCreate: (data: { count: number; namePrefix: string; groupId?: string; platformPreset?: string; randomizeFingerprints?: boolean }) =>
    api.post<{ profiles: Profile[]; count: number }>('/profiles/bulk-create', data),

  bulkDelete: (profileIds: string[]) =>
    api.post('/profiles/bulk-delete', { profileIds }),

  getFingerprint: (id: string) =>
    api.get<Fingerprint>(`/profiles/${id}/fingerprint`),

  updateFingerprint: (id: string, data: Partial<Fingerprint>) =>
    api.patch<Fingerprint>(`/profiles/${id}/fingerprint`, data),

  randomizeFingerprint: (id: string) =>
    api.post<Fingerprint>(`/profiles/${id}/fingerprint/randomize`),
};

export const groupsApi = {
  list: () =>
    api.get<ProfileGroup[]>('/groups'),

  create: (data: { name: string; color?: string }) =>
    api.post<ProfileGroup>('/groups', data),

  update: (id: string, data: { name?: string; color?: string }) =>
    api.patch<ProfileGroup>(`/groups/${id}`, data),

  delete: (id: string) =>
    api.delete(`/groups/${id}`),
};

export const presetsApi = {
  list: () =>
    api.get<PlatformPreset[]>('/presets'),

  get: (id: string) =>
    api.get<PlatformPreset>(`/presets/${id}`),
};
