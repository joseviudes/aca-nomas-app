export type UploadBusinessPhotoResult = {
  photoUrl: string;
};

export interface BusinessPhotoAdapter {
  uploadPhoto: (slug: string, file: File) => Promise<UploadBusinessPhotoResult>;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
        return;
      }
      reject(new Error('No se pudo leer el archivo seleccionado.'));
    };
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.readAsDataURL(file);
  });
}

// Adaptador de ejemplo para Fase A (D-40, D-60).
// En Fase B se reemplaza por PUT /businesses/:slug/photo cuando entre US-19 [BE].
export function createFixtureBusinessPhotoAdapter(): BusinessPhotoAdapter {
  return {
    async uploadPhoto(_slug: string, file: File): Promise<UploadBusinessPhotoResult> {
      const photoUrl = await readFileAsDataUrl(file);
      return { photoUrl };
    },
  };
}

export const defaultBusinessPhotoAdapter: BusinessPhotoAdapter =
  createFixtureBusinessPhotoAdapter();
