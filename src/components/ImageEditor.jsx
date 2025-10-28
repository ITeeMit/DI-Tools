import { useState, useRef, useCallback } from 'react';
import Cropper from 'react-easy-crop';

// Image Editor — Crop • Resize • Remove Background
// Adapted from RAW/react_image_editor_crop_resize_remove_background.jsx (removed TS types)
// Uses Tailwind CSS; background removal expects a backend proxy at /api/remove-bg

const ImageEditor = () => {
  const inputRef = useRef(null);
  const [src, setSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [resizedWidth, setResizedWidth] = useState(800);
  const [resizedHeight, setResizedHeight] = useState(600);
  const [keepAspect, setKeepAspect] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  // Crop aspect preset: free | 1:1 | 4:3 | 16:9
  const [aspectPreset, setAspectPreset] = useState('free');
  // Output format & quality
  const [outputFormat, setOutputFormat] = useState('image/png');
  const [outputQuality, setOutputQuality] = useState(0.92);

  const aspectValue = aspectPreset === '1:1'
    ? 1
    : aspectPreset === '4:3'
    ? 4 / 3
    : aspectPreset === '16:9'
    ? 16 / 9
    : null;

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    setPreviewUrl(null);
  };

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.addEventListener('load', () => resolve(img));
      img.addEventListener('error', (err) => reject(err));
      img.setAttribute('crossOrigin', 'anonymous');
      img.src = url;
    });

  const getCroppedImg = async (imageSrc, pixelCrop, rotation = 0, type = 'image/png', quality = 0.92) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ไม่สามารถสร้าง canvas context ได้');

    const maxSize = Math.max(image.width, image.height);
    const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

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

    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = pixelCrop.width;
    outputCanvas.height = pixelCrop.height;
    const outputCtx = outputCanvas.getContext('2d');
    if (!outputCtx) throw new Error('ไม่สามารถสร้าง output canvas context ได้');

    outputCtx.putImageData(
      data,
      Math.round(0 - (safeArea / 2 - image.width / 2) - pixelCrop.x),
      Math.round(0 - (safeArea / 2 - image.height / 2) - pixelCrop.y)
    );

    return new Promise((resolve) =>
      outputCanvas.toBlob((file) => resolve(file), type, quality)
    );
  };

  const resizeImageBlob = async (blob, width, height, type = 'image/png', quality = 0.92) => {
    const url = URL.createObjectURL(blob);
    const img = await createImage(url);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ไม่สามารถสร้าง canvas context ได้');
    ctx.drawImage(img, 0, 0, width, height);
    return new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), type, quality)
    );
  };

  const handleGenerate = async () => {
    if (!src || !croppedAreaPixels) return;
    setIsProcessing(true);
    try {
      const croppedBlob = await getCroppedImg(src, croppedAreaPixels, rotation, outputFormat, outputQuality);
      if (!croppedBlob) throw new Error('failed to crop image');

      let finalBlob = croppedBlob;
      if (resizedWidth && resizedHeight) {
        finalBlob = await resizeImageBlob(
          croppedBlob,
          Number(resizedWidth),
          Number(resizedHeight),
          outputFormat,
          outputQuality
        );
      }

      if (!finalBlob) throw new Error('failed to create final image');
      const finalUrl = URL.createObjectURL(finalBlob);
      setPreviewUrl(finalUrl);
    } catch (err) {
      console.error(err);
      alert('เกิดข้อผิดพลาดในการประมวลผลรูปภาพ');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveBackground = async () => {
    if (!src) return;
    setIsProcessing(true);
    try {
      const resp = await fetch(src);
      const blob = await resp.blob();
      const fd = new FormData();
      fd.append('image', blob, 'upload.png');

      const r = await fetch('/api/remove-bg', {
        method: 'POST',
        body: fd,
      });

      if (!r.ok) throw new Error('Backend remove-bg failed');
      const json = await r.json();
      if (!json || !json.imageUrl) throw new Error('Invalid response from remove-bg API');

      setSrc(json.imageUrl);
      setPreviewUrl(null);
    } catch (err) {
      console.error(err);
      alert('ไม่สามารถลบ background ได้ — ตรวจสอบการตั้งค่า backend และ API key');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWidthChange = (v) => {
    if (v === '') return setResizedWidth('');
    const w = Number(v);
    if (keepAspect && src) {
      if (croppedAreaPixels) {
        const ratio = croppedAreaPixels.height / croppedAreaPixels.width;
        setResizedHeight(Math.round(w * ratio));
      }
    }
    setResizedWidth(w);
  };

  const handleHeightChange = (v) => {
    if (v === '') return setResizedHeight('');
    const h = Number(v);
    if (keepAspect && src) {
      if (croppedAreaPixels) {
        const ratio = croppedAreaPixels.width / croppedAreaPixels.height;
        setResizedWidth(Math.round(h * ratio));
      }
    }
    setResizedHeight(h);
  };

  const setScale = (scale) => {
    if (!croppedAreaPixels) return;
    const w = Math.round(croppedAreaPixels.width * scale);
    const h = Math.round(croppedAreaPixels.height * scale);
    setResizedWidth(w);
    setResizedHeight(h);
  };

  const handleReset = () => {
    setSrc(null);
    setPreviewUrl(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setCroppedAreaPixels(null);
    setResizedWidth(800);
    setResizedHeight(600);
    setKeepAspect(true);
    setAspectPreset('free');
    setOutputFormat('image/png');
    setOutputQuality(0.92);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="card">
        <h1 className="text-lg font-semibold mb-4">เครื่องมือแก้ไขรูป — อัปโหลด • ตัดภาพ • ปรับขนาด </h1>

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
                  aspect={aspectValue}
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
                <label className="block text-sm mb-1">สัดส่วนครอป</label>
                <div className="flex flex-wrap gap-2">
                  {['free','1:1','4:3','16:9'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setAspectPreset(p)}
                      className={`px-3 py-1 rounded border ${aspectPreset===p ? 'bg-sky-600 text-white border-sky-600' : 'bg-white'}`}
                    >
                      {p === 'free' ? 'Free' : p}
                    </button>
                  ))}
                </div>
              </div>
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

            <div className="mb-3">
              <label className="block text-sm mb-1">สเกลด่วน</label>
              <div className="flex flex-wrap gap-2">
                {[0.5, 1, 2].map((s) => (
                  <button
                    key={s}
                    onClick={() => setScale(s)}
                    className="px-3 py-1 rounded border bg-white hover:bg-gray-50"
                    disabled={!croppedAreaPixels}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm">รูปแบบไฟล์ (Format)</label>
                <select
                  className="border p-2 rounded w-full"
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value)}
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>
              <div>
                <label className="block text-sm">คุณภาพ (สำหรับ JPEG/WebP)</label>
                <input
                  type="range"
                  min={0.6}
                  max={0.95}
                  step={0.01}
                  value={outputQuality}
                  onChange={(e) => setOutputQuality(Number(e.target.value))}
                  className="w-full"
                />
                <div className="text-xs text-gray-500 mt-1">{Math.round(outputQuality*100)}%</div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleGenerate}
                className="px-4 py-2 bg-sky-600 text-white rounded disabled:opacity-50"
                disabled={!src || isProcessing}
              >
                {isProcessing ? 'Processing...' : 'Crop & Resize'}
              </button>

              <button
                onClick={handleRemoveBackground}
                className="px-4 py-2 border rounded"
                disabled={!src || isProcessing}
              >
                Remove Background
              </button>

              <button
                onClick={handleReset}
                className="px-4 py-2 border rounded"
                disabled={isProcessing}
              >
                Reset
              </button>

              <a
                className={`px-4 py-2 rounded ${previewUrl ? 'border bg-green-50' : 'opacity-50 pointer-events-none'}`}
                href={previewUrl || undefined}
                download={previewUrl ? `edited-image.${outputFormat==='image/png'?'png':outputFormat==='image/jpeg'?'jpg':'webp'}` : undefined}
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
                <li>PNG จะไม่สนใจค่าคุณภาพ (quality) ส่วน JPEG/WebP จะใช้ค่าที่ตั้งไว้</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;