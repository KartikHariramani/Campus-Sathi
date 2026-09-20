import { supabase, isSupabaseConfigured } from './supabase';

export type StorageBucket = 'avatars' | 'listing-images' | 'property-images' | 'mess-images';

/**
 * Upload an image file to Supabase Storage, with fallback to base64 DataURL
 * @param file File object from file input
 * @param bucket StorageBucket name
 * @param path Optional subfolder/filename
 * @returns Public URL of uploaded image or DataURL
 */
export async function uploadImage(
  file: File,
  bucket: StorageBucket = 'listing-images',
  path?: string
): Promise<string> {
  // If Supabase is configured and ready, upload to Supabase Storage
  if (isSupabaseConfigured && supabase) {
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${path ? path + '/' : ''}${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (!uploadError) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
        if (data?.publicUrl) {
          return data.publicUrl;
        }
      } else {
        console.warn(`Supabase Storage upload to ${bucket} failed:`, uploadError.message);
      }
    } catch (err) {
      console.warn('Storage upload error, falling back to base64:', err);
    }
  }

  // Fallback / Offline / Local mode: Convert to optimized base64 DataURL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file as DataURL'));
      }
    };
    reader.onerror = () => reject(new Error('FileReader error reading file'));
    reader.readAsDataURL(file);
  });
}
