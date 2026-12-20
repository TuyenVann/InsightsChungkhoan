/** Kho file (ảnh). Đổi nhà cung cấp thì viết class mới implements interface này. */
export interface MediaStorage {
  upload(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
  remove(paths: string[]): Promise<void>;
  publicUrl(path: string): string;
}
