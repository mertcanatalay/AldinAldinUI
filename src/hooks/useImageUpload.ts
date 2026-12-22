import { useState } from 'react';
import { toast } from 'react-toastify';
import { checkImage, fileService, type UploadFolder } from '../api/services/fileService';

/** Dosya seçildiğinde kontrol edip yükler; yüklenen url'i onUploaded ile verir */
export function useImageUpload(folder: UploadFolder, onUploaded: (url: string) => void) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file?: File | null) => {
    if (!file) return;
    const error = checkImage(file);
    if (error) {
      toast.error(error);
      return;
    }
    setUploading(true);
    try {
      onUploaded(await fileService.uploadImage(file, folder));
    } catch {
      /* hata mesajını axios interceptor gösterir */
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading };
}
