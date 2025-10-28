import { useState } from 'react';
import ImageUpload from './ImageUpload';
import ImageCanvas from './ImageCanvas';
import CropControls from './CropControls';
import ResizeControls from './ResizeControls';
import TransformControls from './TransformControls';
import FilterControls from './FilterControls';
import { ImageState, CropArea, FilterValues } from './types';

export default function ImageEditorTool() {
  const [imageState, setImageState] = useState<ImageState>({
    original: null,
    current: null,
    originalWidth: 0,
    originalHeight: 0,
    currentWidth: 0,
    currentHeight: 0,
  });

  const [activeTab, setActiveTab] = useState<'crop' | 'resize' | 'transform' | 'filters'>('crop');
  const [cropArea, setCropArea] = useState<CropArea>({ left: 0, top: 0, right: 0, bottom: 0 });
  const [showCropOverlay, setShowCropOverlay] = useState(true);
  const [filters, setFilters] = useState<FilterValues>({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    preset: 'none',
  });
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [rotation, setRotation] = useState(0);

  const handleImageLoad = (image: HTMLImageElement) => {
    setImageState({
      original: image,
      current: image,
      originalWidth: image.width,
      originalHeight: image.height,
      currentWidth: image.width,
      currentHeight: image.height,
    });
    setCropArea({ left: 0, top: 0, right: image.width, bottom: image.height });
  };

  const handleCropApply = (croppedImage: HTMLImageElement) => {
    setImageState(prev => ({
      ...prev,
      current: croppedImage,
      currentWidth: croppedImage.width,
      currentHeight: croppedImage.height,
    }));
    setCropArea({ left: 0, top: 0, right: croppedImage.width, bottom: croppedImage.height });
  };

  const handleResize = (width: number, height: number) => {
    if (!imageState.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(imageState.current, 0, 0, width, height);

    const resizedImage = new Image();
    resizedImage.src = canvas.toDataURL('image/jpeg', 1.0);
    resizedImage.onload = () => {
      setImageState(prev => ({
        ...prev,
        current: resizedImage,
        currentWidth: width,
        currentHeight: height,
      }));
      setCropArea({ left: 0, top: 0, right: width, bottom: height });
    };
  };

  const handleTransform = () => {
    if (!imageState.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const angle = rotation * Math.PI / 180;
    const isRotated = rotation % 180 !== 0;

    canvas.width = isRotated ? imageState.currentHeight : imageState.currentWidth;
    canvas.height = isRotated ? imageState.currentWidth : imageState.currentHeight;

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(angle);
    ctx.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
    ctx.drawImage(imageState.current, -imageState.currentWidth / 2, -imageState.currentHeight / 2);

    const transformedImage = new Image();
    transformedImage.src = canvas.toDataURL('image/jpeg', 1.0);
    transformedImage.onload = () => {
      setImageState(prev => ({
        ...prev,
        current: transformedImage,
        currentWidth: canvas.width,
        currentHeight: canvas.height,
      }));
      setCropArea({ left: 0, top: 0, right: canvas.width, bottom: canvas.height });
      setRotation(0);
      setFlipHorizontal(false);
      setFlipVertical(false);
    };
  };

  const handleReset = () => {
    if (imageState.original) {
      setImageState(prev => ({
        ...prev,
        current: prev.original,
        currentWidth: prev.originalWidth,
        currentHeight: prev.originalHeight,
      }));
      setCropArea({ left: 0, top: 0, right: imageState.originalWidth, bottom: imageState.originalHeight });
      setFilters({ brightness: 100, contrast: 100, saturation: 100, preset: 'none' });
      setFlipHorizontal(false);
      setFlipVertical(false);
      setRotation(0);
    }
  };

  const handleDownload = () => {
    if (!imageState.current) return;

    const canvas = document.createElement('canvas');
    canvas.width = imageState.currentWidth;
    canvas.height = imageState.currentHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply filters
    ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`;
    ctx.drawImage(imageState.current, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `edited-image-${Date.now()}.jpg`;
      link.click();
      URL.revokeObjectURL(url);
    }, 'image/jpeg', 1.0);
  };

  // Removed remove-background feature button per request

  const tabs = [
    { id: 'crop', label: 'Crop รูปภาพ', icon: '✂️' },
    { id: 'resize', label: 'Resize', icon: '📏' },
    { id: 'transform', label: 'Flip & Rotate', icon: '🔄' },
    { id: 'filters', label: 'Colors & Filters', icon: '🎨' },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="card">
        <h1 className="text-lg font-semibold mb-4">เครื่องมือแก้ไขรูป — อัปโหลด • ตัดภาพ • ปรับขนาด • แต่งสี</h1>

        {!imageState.current ? (
          <ImageUpload onImageLoad={handleImageLoad} />
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Canvas Area */}
            <div className="lg:col-span-2">
              <ImageCanvas
                image={imageState.current}
                cropArea={cropArea}
                showCropOverlay={showCropOverlay && activeTab === 'crop'}
                filters={filters}
                onCropChange={setCropArea}
                imageWidth={imageState.currentWidth}
                imageHeight={imageState.currentHeight}
              />

              <div className="mt-4 flex flex-wrap gap-3 justify-center">
                <button
                  onClick={handleDownload}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <span>💾</span>
                  ดาวน์โหลด
                </button>
                {/* Removed: ลบพื้นหลัง button */}
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <span>🔄</span>
                  รีเซ็ต
                </button>
                <button
                  onClick={() => {
                    setImageState({
                      original: null,
                      current: null,
                      originalWidth: 0,
                      originalHeight: 0,
                      currentWidth: 0,
                      currentHeight: 0,
                    });
                  }}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  <span>🗑️</span>
                  เปลี่ยนรูป
                </button>
              </div>
            </div>

            {/* Controls Area */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6">
                {/* Image Info */}
                <div className="mb-6 p-4 bg-slate-50 rounded-lg">
                  <h3 className="font-semibold text-slate-700 mb-2">ข้อมูลรูปภาพ</h3>
                  <div className="space-y-1 text-sm text-slate-600">
                    <p>ขนาดเดิม: {imageState.originalWidth} × {imageState.originalHeight}</p>
                    <p>ขนาดปัจจุบัน: {imageState.currentWidth} × {imageState.currentHeight}</p>
                  </div>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-2 gap-2 mb-6">
                  {tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-3 rounded-lg font-medium transition-all ${
                        activeTab === tab.id
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span className="block text-xl mb-1">{tab.icon}</span>
                      <span className="text-sm">{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div>
                  {activeTab === 'crop' && (
                    <CropControls
                      cropArea={cropArea}
                      imageWidth={imageState.currentWidth}
                      imageHeight={imageState.currentHeight}
                      showOverlay={showCropOverlay}
                      onCropChange={setCropArea}
                      onToggleOverlay={() => setShowCropOverlay(!showCropOverlay)}
                      onApply={() => {
                        if (!imageState.current) return;
                        const canvas = document.createElement('canvas');
                        const width = cropArea.right - cropArea.left;
                        const height = cropArea.bottom - cropArea.top;
                        canvas.width = width;
                        canvas.height = height;
                        const ctx = canvas.getContext('2d');
                        if (!ctx) return;
                        ctx.drawImage(
                          imageState.current,
                          cropArea.left,
                          cropArea.top,
                          width,
                          height,
                          0,
                          0,
                          width,
                          height
                        );
                        const croppedImage = new Image();
                        croppedImage.src = canvas.toDataURL('image/jpeg', 1.0);
                        croppedImage.onload = () => handleCropApply(croppedImage);
                      }}
                    />
                  )}

                  {activeTab === 'resize' && (
                    <ResizeControls
                      currentWidth={imageState.currentWidth}
                      currentHeight={imageState.currentHeight}
                      onResize={handleResize}
                    />
                  )}

                  {activeTab === 'transform' && (
                    <TransformControls
                      flipHorizontal={flipHorizontal}
                      flipVertical={flipVertical}
                      rotation={rotation}
                      onFlipHorizontal={() => setFlipHorizontal(!flipHorizontal)}
                      onFlipVertical={() => setFlipVertical(!flipVertical)}
                      onRotateLeft={() => setRotation((rotation - 90) % 360)}
                      onRotateRight={() => setRotation((rotation + 90) % 360)}
                      onApply={handleTransform}
                    />
                  )}

                  {activeTab === 'filters' && (
                    <FilterControls
                      filters={filters}
                      onFilterChange={setFilters}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="text-xs text-gray-500">
        <p>หมายเหตุ:</p>
        <ul className="list-disc ml-5">
          <li>ฟีเจอร์ Remove Background ต้องมี backend proxy เพื่อเก็บ API key ของผู้ให้บริการ (เช่น remove.bg หรือ Cloudinary).</li>
          <li>ตัวอย่าง backend endpoint: <code>/api/remove-bg</code> รับ form-data ชื่อ "image" และคืนค่า JSON {'{ imageUrl: string }'}.</li>
          <li>หากต้องการให้ทำงานแบบ client-only สามารถ integrate โมเดล ML บนเบราว์เซอร์ (เช่น u2net WASM) แต่ซับซ้อนและหนักบน client.</li>
        </ul>
      </div>
    </div>
  );
}