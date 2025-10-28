import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

interface ImageUploadProps {
  onImageLoad: (image: HTMLImageElement) => void;
}

export default function ImageUpload({ onImageLoad }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, GIF)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => onImageLoad(img);
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          border-4 border-dashed rounded-2xl p-16 text-center cursor-pointer
          transition-all duration-300 bg-white shadow-xl
          ${isDragging
            ? 'border-blue-500 bg-blue-50 scale-105'
            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }
        `}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
            <Upload className="w-12 h-12 text-blue-600" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              อัปโหลดรูปภาพ
            </h3>
            <p className="text-slate-600 mb-1">
              ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์
            </p>
            <p className="text-sm text-slate-500">
              รองรับ JPG, PNG, GIF
            </p>
          </div>
          <button className="mt-4 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
            เลือกไฟล์
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div className="p-4 bg-white rounded-lg shadow">
          <div className="text-3xl mb-2">✂️</div>
          <div className="font-semibold text-slate-700">Crop</div>
          <div className="text-sm text-slate-500">ตัดรูปภาพ</div>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <div className="text-3xl mb-2">📏</div>
          <div className="font-semibold text-slate-700">Resize</div>
          <div className="text-sm text-slate-500">ปรับขนาด</div>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <div className="text-3xl mb-2">🔄</div>
          <div className="font-semibold text-slate-700">Transform</div>
          <div className="text-sm text-slate-500">พลิก หมุน</div>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <div className="text-3xl mb-2">🎨</div>
          <div className="font-semibold text-slate-700">Filters</div>
          <div className="text-sm text-slate-500">ฟิลเตอร์</div>
        </div>
      </div>
    </div>
  );
}