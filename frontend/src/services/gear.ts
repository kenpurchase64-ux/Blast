import { Platform } from 'react-native';
import { API_BASE_URL, getAuthHeaders } from '../config/api';

export interface GearPhoto {
  uri: string;
  name: string;
  type: string;
}

export const gearService = {
  /**
   * Creates gear via multipart POST /gear (image optional, host/manufacturer
   * role required). The numeric fields arrive as multipart strings and are
   * coerced server-side.
   */
  async createGear(fields: Record<string, any>, photo?: GearPhoto | null) {
    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        form.append(key, String(value));
      }
    });

    if (photo) {
      if (Platform.OS === 'web') {
        const blob = await (await fetch(photo.uri)).blob();
        form.append('image', blob, photo.name);
      } else {
        form.append('image', { uri: photo.uri, name: photo.name, type: photo.type } as any);
      }
    }

    // Note: no Content-Type header — fetch sets the multipart boundary.
    const res = await fetch(`${API_BASE_URL}/gear`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: form,
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(json?.message || json?.error || `Upload failed (${res.status})`);
    }
    return json;
  },
};
