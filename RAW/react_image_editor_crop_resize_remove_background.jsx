import React, { useState, useRef, useCallback } from "react";
import Cropper from "react-easy-crop";

// Single-file React component (TSX-compatible) implementing:
// - image upload
// - crop (react-easy-crop)
// - resize (canvas)
// - background removal (via an API proxy endpoint /api/remove-bg)
// Styling uses Tailwind CSS (assumes Tailwind is set up in project)

export default function ImageEditor() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resizedWidth, setResizedWidth] = useState<number | "">(800);
  const [resizedHeight, setResizedHeight] = useState<number | "">(600);
  const [keepAspect, setKeepAspect] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    setPreviewUrl(null);
  };

  const onCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // Utility: create an image element from URL
  const createImage = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.addEventListener("load", () => resolve(img));
      img.addEventListener("error", (err) => reject(err));
      img.setAttribute("crossOrigin", "anonymous");
      img.src = url;
    });

  // Get cropped image as a blob (uses canvas)
  const getCroppedImg = async (imageSrc: string, pixelCrop: any, rotation = 0) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("ไม่สามารถสร้าง canvas context ได้");

    const maxSize = Math.max(image.width, image.height);
    const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

    // set canvas to safe area to rotate around center
    canvas.width = safeArea;
    canvas.height = safeArea;

    ctx.translate(safeArea / 2, safeArea / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-safeArea / 2, -safeArea / 2);

    ctx.drawImage(
      image,
      (safeArea - image.width) / 2,
      (safeArea - image.height) / 2
    );

    const data = ctx.getImageData(0, 0, safeArea, safeArea);

    // crop the rotated image
    const outputCanvas = document.createElement("canvas");
    outputCanvas.width = pixelCrop.width;
    outputCanvas.height = pixelCrop.height;
    const outputCtx = outputCanvas.getContext("2d");
    if (!outputCtx) throw new Error("ไม่สามารถสร้าง output canvas context ได้");

    outputCtx.putImageData(
      data,
      Math.round(0 - (safeArea / 2 - image.width / 2) - pixelCrop.x),
      Math.round(0 - (safeArea / 2 - image.height / 2) - pixelCrop.y)
    );

    return new Promise<Blob | null>((resolve) =>
      outputCanvas.toBlob((file) => resolve(file), "image/png")
    );
  };

  // Resize blob/image with canvas
  const resizeImageBlob = async (blob: Blob, width: number, height: number) => {
    const url = URL.createObjectURL(blob);
    const img = await createImage(url);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("ไม่สามารถสร้าง canvas context ได้");
    ctx.drawImage(img, 0, 0, width, height);
    return new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png", 0.92)
    );
  };

  const handleGenerate = async () => {
    if (!src || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const croppedBlob = await getCroppedImg(src, croppedAreaPixels, rotation);
      if (!croppedBlob) throw new Error("failed to crop image");

      // Resize if user provided dimensions
      let finalBlob: Blob | null = croppedBlob;
      if (resizedWidth && resizedHeight) {
        finalBlob = await resizeImageBlob(croppedBlob, Number(resizedWidth), Number(resizedHeight));
      }

      if (!finalBlob) throw new Error("failed to create final image");
      const finalUrl = URL.createObjectURL(finalBlob);
      setPreviewUrl(finalUrl);
    } catch (err) {
      console.error(err);
      alert("เกิดข้อผิดพลาดในการประมวลผลรูปภาพ");
    } finally {
      setIsProcessing(false);
    }
  };

  // Remove background via backend proxy. The backend should call a 3rd-party API like remove.bg or Cloudinary
  // Endpoint contract: POST /api/remove-bg with form-data "image" => returns { success: true, imageUrl: "..." }
  const handleRemoveBackground = async () => {
    if (!src) return;
    setIsProcessing(true);
    try {
      // fetch the image as blob
      const resp = await fetch(src);
      const blob = await resp.blob();
      const fd = new FormData();
      fd.append("image", blob, "upload.png");

      const r = await fetch("/api/remove-bg", {
        method: "POST",
        body: fd,
      });

      if (!r.ok) throw new Error("Backend remove-bg failed");
      const json = await r.json();
      if (!json || !json.imageUrl) throw new Error("Invalid response from remove-bg API");

      // replace current source with returned url
      setSrc(json.imageUrl);
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      alert("ไม่สามารถลบ background ได้ — ตรวจสอบการตั้งค่า backend และ API key");
    } finally {
      setIsProcessing(false);
    }
  };

  // Helpers to handle resize aspect ratio lock
  const handleWidthChange = (v: string) => {
    if (!v) return setResizedWidth("");
    const w = Number(v);
    if (keepAspect && src) {
      // compute aspect from croppedAreaPixels if present, otherwise from image natural size
      if (croppedAreaPixels) {
        const ratio = croppedAreaPixels.height / croppedAreaPixels.width;
        setResizedHeight(Math.round(w * ratio));
      }
    }
    setResizedWidth(w);
  };

  const handleHeightChange = (v: string) => {
    if (!v) return setResizedHeight("");
    const h = Number(v);
    if (keepAspect && src) {
      if (croppedAreaPixels) {
        const ratio = croppedAreaPixels.width / croppedAreaPixels.height;
        setResizedWidth(Math.round(h * ratio));
      }
    }
    setResizedHeight(h);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Image Editor — Crop • Resize • Remove Background</h1>

      <div className="mb-4">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={onFileChange}
          className="block"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg p-4 shadow-sm min-h-[420px] flex flex-col">
          <div className="flex-1 relative bg-gray-50 rounded overflow-hidden">
            {src ? (
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={null}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onRotationChange={setRotation}
                onCropComplete={onCropComplete}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">อัปโหลดรูปภาพเพื่อเริ่มต้น</div>
            )}
          </div>

          <div className="mt-4 space-y-2">
            <div>
              <label className="block text-sm">Zoom</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm">Rotation</label>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h2 className="font-semibold mb-2">Output / Controls</h2>

          <div className="mb-3">
            <label className="block text-sm">Width</label>
            <input
              type="number"
              value={resizedWidth}
              onChange={(e) => handleWidthChange(e.target.value)}
              className="border p-2 rounded w-full"
            />
          </div>
          <div className="mb-3">
            <label className="block text-sm">Height</label>
            <input
              type="number"
              value={resizedHeight}
              onChange={(e) => handleHeightChange(e.target.value)}
              className="border p-2 rounded w-full"
            />
          </div>

          <div className="mb-3 flex items-center gap-2">
            <input
              id="aspect"
              type="checkbox"
              checked={keepAspect}
              onChange={() => setKeepAspect((s) => !s)}
            />
            <label htmlFor="aspect" className="text-sm">Lock aspect ratio</label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              className="px-4 py-2 bg-sky-600 text-white rounded disabled:opacity-50"
              disabled={!src || isProcessing}
            >
              {isProcessing ? "Processing..." : "Crop & Resize"}
            </button>

            <button
              onClick={handleRemoveBackground}
              className="px-4 py-2 border rounded"
              disabled={!src || isProcessing}
            >
              Remove Background
            </button>

            <a
              className={`px-4 py-2 rounded ${previewUrl ? "border bg-green-50" : "opacity-50 pointer-events-none"}`}
              href={previewUrl || undefined}
              download={previewUrl ? "edited-image.png" : undefined}
            >
              Download
            </a>
          </div>

          <div className="mt-4">
            <label className="block text-sm mb-2">Preview</label>
            <div className="w-full h-56 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
              {previewUrl ? (
                <img src={previewUrl} alt="preview" className="max-w-full max-h-full" />
              ) : src ? (
                <img src={src} alt="source" className="max-w-full max-h-full opacity-60" />
              ) : (
                <div className="text-gray-400">ยังไม่มีภาพตัวอย่าง</div>
              )}
            </div>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            <p>หมายเหตุ:</p>
            <ul className="list-disc ml-5">
              <li>ฟีเจอร์ Remove Background ต้องมี backend proxy เพื่อเก็บ API key ของผู้ให้บริการ (เช่น remove.bg หรือ Cloudinary).</li>
              <li>ตัวอย่าง backend endpoint: <code>/api/remove-bg</code> รับ form-data ชื่อ "image" และคืนค่า JSON <code>{'{ imageUrl: string }'}</code>.</li>
              <li>หากต้องการให้ทำงานแบบ client-only สามารถ integrate โมเดล ML บนเบราว์เซอร์ (เช่น u2net WASM) แต่ซับซ้อนและหนักบน client.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
