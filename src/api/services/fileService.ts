import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';

export type UploadFolder = 'products' | 'stores';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp';

/** Yüklemeden önce tarayıcıda hızlı kontrol (asıl kontrol API'de) */
export function checkImage(file: File): string | null {
  if (!IMAGE_ACCEPT.split(',').includes(file.type)) return 'Sadece JPG, PNG veya WEBP fotoğraf yükleyebilirsiniz.';
  if (file.size > MAX_IMAGE_BYTES) return 'Fotoğraf en fazla 5 MB olabilir.';
  return null;
}

export const fileService = {
  /**
   * Fotoğrafı API üzerinden SFTP'ye yükler; dönen url ürün / mağaza kaydına yazılır.
   * @param token Oturum henüz kaydedilmemişse (ör. kayıt sonrası logo) kullanılacak token
   */
  async uploadImage(file: File, folder: UploadFolder, token?: string): Promise<string> {
    if (USE_MOCK) return mockResponse(URL.createObjectURL(file), 400);
    const form = new FormData();
    form.append('file', file);
    form.append('folder', folder);
    const { data } = await axiosClient.post<{ url: string }>('/files', form, {
      headers: { 'Content-Type': 'multipart/form-data', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      timeout: 60000,
    });
    return data.url;
  },
};
