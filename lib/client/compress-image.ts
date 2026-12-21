// Nén ảnh ngay trên trình duyệt trước khi tải lên: cạnh dài tối đa 2000px, WebP (Safari cũ không mã hoá WebP thì dùng JPEG).
// Ảnh điện thoại 4–8 MB thường còn 200–500 KB, tải nhanh và tiết kiệm dung lượng kho ảnh.

export type CompressedImage = { blob: Blob; width: number; height: number };

const MAX_EDGE = 2000;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(file: File): Promise<CompressedImage> {
  // imageOrientation: xoay đúng theo EXIF của ảnh chụp điện thoại.
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ xử lý ảnh");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob = await toBlob(canvas, "image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", 0.85);
  if (!blob) throw new Error("Không nén được ảnh");
  return { blob, width, height };
}

/** Ngày chụp gợi ý = ngày sửa file (điện thoại thường là ngày chụp), dạng YYYY-MM-DD theo giờ máy. */
export function fileDate(file: File) {
  const d = new Date(file.lastModified || Date.now());
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
