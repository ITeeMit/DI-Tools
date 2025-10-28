import { useRef, useEffect, useState } from 'react';
import { CropArea, FilterValues } from './types';

interface ImageCanvasProps {
  image: HTMLImageElement;
  cropArea: CropArea;
  showCropOverlay: boolean;
  filters: FilterValues;
  onCropChange: (crop: CropArea) => void;
  imageWidth: number;
  imageHeight: number;
}

type HandlePosition = 'tl' | 'tr' | 'bl' | 'br' | 't' | 'r' | 'b' | 'l' | 'move' | null;

export default function ImageCanvas({
  image,
  cropArea,
  showCropOverlay,
  filters,
  onCropChange,
  imageWidth,
  imageHeight,
}: ImageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragHandle, setDragHandle] = useState<HandlePosition>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !image) return;

    const containerWidth = container.clientWidth;
    const containerHeight = Math.min(600, window.innerHeight * 0.6);
    const scaleX = containerWidth / imageWidth;
    const scaleY = containerHeight / imageHeight;
    const newScale = Math.min(scaleX, scaleY, 1);

    setScale(newScale);
    canvas.width = imageWidth * newScale;
    canvas.height = imageHeight * newScale;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturation}%)`;

    if (filters.preset === 'grayscale') {
      ctx.filter += ' grayscale(100%)';
    } else if (filters.preset === 'vintage') {
      ctx.filter += ' sepia(40%) contrast(90%)';
    } else if (filters.preset === 'warm') {
      ctx.filter += ' sepia(20%)';
    } else if (filters.preset === 'cool') {
      ctx.filter += ' hue-rotate(180deg)';
    } else if (filters.preset === 'dramatic') {
      ctx.filter = 'contrast(150%) brightness(90%) saturate(120%)';
    }

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    if (showCropOverlay) {
      ctx.filter = 'none';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cropX = cropArea.left * newScale;
      const cropY = cropArea.top * newScale;
      const cropWidth = (cropArea.right - cropArea.left) * newScale;
      const cropHeight = (cropArea.bottom - cropArea.top) * newScale;

      ctx.clearRect(cropX, cropY, cropWidth, cropHeight);
      ctx.drawImage(
        image,
        cropArea.left,
        cropArea.top,
        cropArea.right - cropArea.left,
        cropArea.bottom - cropArea.top,
        cropX,
        cropY,
        cropWidth,
        cropHeight
      );

      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(cropX, cropY, cropWidth, cropHeight);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cropX + (cropWidth / 3) * i, cropY);
        ctx.lineTo(cropX + (cropWidth / 3) * i, cropY + cropHeight);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cropX, cropY + (cropHeight / 3) * i);
        ctx.lineTo(cropX + cropWidth, cropY + (cropHeight / 3) * i);
        ctx.stroke();
      }

      ctx.fillStyle = '#fff';
      const handleSize = 8;
      const handles = [
        { x: cropX, y: cropY },
        { x: cropX + cropWidth, y: cropY },
        { x: cropX, y: cropY + cropHeight },
        { x: cropX + cropWidth, y: cropY + cropHeight },
        { x: cropX + cropWidth / 2, y: cropY },
        { x: cropX + cropWidth, y: cropY + cropHeight / 2 },
        { x: cropX + cropWidth / 2, y: cropY + cropHeight },
        { x: cropX, y: cropY + cropHeight / 2 },
      ];

      handles.forEach(handle => {
        ctx.fillRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
      });
    }
  }, [image, cropArea, showCropOverlay, filters, scale, imageWidth, imageHeight]);

  const getHandleAtPosition = (x: number, y: number): HandlePosition => {
    if (!showCropOverlay) return null;

    const cropX = cropArea.left * scale;
    const cropY = cropArea.top * scale;
    const cropWidth = (cropArea.right - cropArea.left) * scale;
    const cropHeight = (cropArea.bottom - cropArea.top) * scale;
    const handleSize = 12;

    const handles: Array<{ pos: HandlePosition; x: number; y: number }> = [
      { pos: 'tl', x: cropX, y: cropY },
      { pos: 'tr', x: cropX + cropWidth, y: cropY },
      { pos: 'bl', x: cropX, y: cropY + cropHeight },
      { pos: 'br', x: cropX + cropWidth, y: cropY + cropHeight },
      { pos: 't', x: cropX + cropWidth / 2, y: cropY },
      { pos: 'r', x: cropX + cropWidth, y: cropY + cropHeight / 2 },
      { pos: 'b', x: cropX + cropWidth / 2, y: cropY + cropHeight },
      { pos: 'l', x: cropX, y: cropY + cropHeight / 2 },
    ];

    for (const handle of handles) {
      if (Math.abs(x - handle.x) < handleSize && Math.abs(y - handle.y) < handleSize) {
        return handle.pos;
      }
    }

    if (x >= cropX && x <= cropX + cropWidth && y >= cropY && y <= cropY + cropHeight) {
      return 'move';
    }

    return null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!showCropOverlay) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const handle = getHandleAtPosition(x, y);
    if (handle) {
      setIsDragging(true);
      setDragHandle(handle);
      setDragStart({ x, y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!isDragging) {
      const handle = getHandleAtPosition(x, y);
      if (handle === 'tl' || handle === 'br') canvas.style.cursor = 'nwse-resize';
      else if (handle === 'tr' || handle === 'bl') canvas.style.cursor = 'nesw-resize';
      else if (handle === 't' || handle === 'b') canvas.style.cursor = 'ns-resize';
      else if (handle === 'l' || handle === 'r') canvas.style.cursor = 'ew-resize';
      else if (handle === 'move') canvas.style.cursor = 'move';
      else canvas.style.cursor = 'default';
      return;
    }

    const dx = (x - dragStart.x) / scale;
    const dy = (y - dragStart.y) / scale;

    let newCrop = { ...cropArea };

    if (dragHandle === 'move') {
      const width = cropArea.right - cropArea.left;
      const height = cropArea.bottom - cropArea.top;
      newCrop.left = Math.max(0, Math.min(imageWidth - width, cropArea.left + dx));
      newCrop.right = newCrop.left + width;
      newCrop.top = Math.max(0, Math.min(imageHeight - height, cropArea.top + dy));
      newCrop.bottom = newCrop.top + height;
    } else {
      if (dragHandle?.includes('t')) newCrop.top = Math.max(0, Math.min(cropArea.bottom - 10, cropArea.top + dy));
      if (dragHandle?.includes('b')) newCrop.bottom = Math.max(cropArea.top + 10, Math.min(imageHeight, cropArea.bottom + dy));
      if (dragHandle?.includes('l')) newCrop.left = Math.max(0, Math.min(cropArea.right - 10, cropArea.left + dx));
      if (dragHandle?.includes('r')) newCrop.right = Math.max(cropArea.left + 10, Math.min(imageWidth, cropArea.right + dx));
    }

    onCropChange(newCrop);
    setDragStart({ x, y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragHandle(null);
  };

  return (
    <div ref={containerRef} className="bg-white rounded-xl shadow-lg p-4">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="max-w-full mx-auto block rounded-lg"
      />
    </div>
  );
}