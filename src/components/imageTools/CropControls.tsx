import { CropArea } from './types';

interface CropControlsProps {
  cropArea: CropArea;
  imageWidth: number;
  imageHeight: number;
  showOverlay: boolean;
  onCropChange: (crop: CropArea) => void;
  onToggleOverlay: () => void;
  onApply: () => void;
}

export default function CropControls({
  cropArea,
  imageWidth,
  imageHeight,
  showOverlay,
  onCropChange,
  onToggleOverlay,
  onApply,
}: CropControlsProps) {
  const cropWidth = cropArea.right - cropArea.left;
  const cropHeight = cropArea.bottom - cropArea.top;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-700 mb-3">Manual Input</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-600 mb-1">ซ้าย (px)</label>
            <input
              type="number"
              value={Math.round(cropArea.left)}
              onChange={(e) => {
                const value = Math.max(0, Math.min(cropArea.right - 10, Number(e.target.value)));
                onCropChange({ ...cropArea, left: value });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">บน (px)</label>
            <input
              type="number"
              value={Math.round(cropArea.top)}
              onChange={(e) => {
                const value = Math.max(0, Math.min(cropArea.bottom - 10, Number(e.target.value)));
                onCropChange({ ...cropArea, top: value });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">ขวา (px)</label>
            <input
              type="number"
              value={Math.round(cropArea.right)}
              onChange={(e) => {
                const value = Math.max(cropArea.left + 10, Math.min(imageWidth, Number(e.target.value)));
                onCropChange({ ...cropArea, right: value });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">ล่าง (px)</label>
            <input
              type="number"
              value={Math.round(cropArea.bottom)}
              onChange={(e) => {
                const value = Math.max(cropArea.top + 10, Math.min(imageHeight, Number(e.target.value)));
                onCropChange({ ...cropArea, bottom: value });
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg">
        <div className="text-sm text-slate-700">
          <div className="font-medium mb-1">ขนาดที่จะ Crop:</div>
          <div>{Math.round(cropWidth)} × {Math.round(cropHeight)} px</div>
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
        <span className="text-sm text-slate-700">แสดงกรอบ Crop</span>
        <button
          onClick={onToggleOverlay}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            showOverlay ? 'bg-blue-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              showOverlay ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <button
        onClick={onApply}
        className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
      >
        ✂️ ตัดรูปภาพ
      </button>

      <div className="text-xs text-slate-500 space-y-1">
        <p>💡 ลากกรอบสีขาวเพื่อปรับพื้นที่ตัด</p>
        <p>💡 ลากจุดควบคุม 8 จุดเพื่อปรับขนาด</p>
      </div>
    </div>
  );
}