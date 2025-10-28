import { useState } from 'react';

interface ResizeControlsProps {
  currentWidth: number;
  currentHeight: number;
  onResize: (width: number, height: number) => void;
}

export default function ResizeControls({
  currentWidth,
  currentHeight,
  onResize,
}: ResizeControlsProps) {
  const [width, setWidth] = useState(currentWidth);
  const [height, setHeight] = useState(currentHeight);
  const [maintainAspect, setMaintainAspect] = useState(true);
  const aspectRatio = currentWidth / currentHeight;

  const handleWidthChange = (newWidth: number) => {
    setWidth(newWidth);
    if (maintainAspect) {
      setHeight(Math.round(newWidth / aspectRatio));
    }
  };

  const handleHeightChange = (newHeight: number) => {
    setHeight(newHeight);
    if (maintainAspect) {
      setWidth(Math.round(newHeight * aspectRatio));
    }
  };

  const presets = [
    { name: 'Instagram (1:1)', width: 1080, height: 1080 },
    { name: 'Facebook (1200×630)', width: 1200, height: 630 },
    { name: 'Twitter (1200×675)', width: 1200, height: 675 },
    { name: 'HD (1920×1080)', width: 1920, height: 1080 },
    { name: 'Full HD (2560×1440)', width: 2560, height: 1440 },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-700 mb-3">ขนาดที่ต้องการ</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-600 mb-1">ความกว้าง (px)</label>
            <input
              type="number"
              value={width}
              onChange={(e) => handleWidthChange(Number(e.target.value))}
              min="1"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">ความสูง (px)</label>
            <input
              type="number"
              value={height}
              onChange={(e) => handleHeightChange(Number(e.target.value))}
              min="1"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
        <span className="text-sm text-slate-700">รักษาสัดส่วน</span>
        <button
          onClick={() => setMaintainAspect(!maintainAspect)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            maintainAspect ? 'bg-blue-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              maintainAspect ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <div>
        <h3 className="font-semibold text-slate-700 mb-2">ขนาดแนะนำ</h3>
        <div className="space-y-2">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => {
                setWidth(preset.width);
                setHeight(preset.height);
              }}
              className="w-full px-3 py-2 text-left text-sm bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <div className="font-medium text-slate-700">{preset.name}</div>
              <div className="text-xs text-slate-500">{preset.width} × {preset.height}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg">
        <div className="text-sm text-slate-700">
          <div className="font-medium mb-1">ขนาดใหม่:</div>
          <div>{width} × {height} px</div>
        </div>
      </div>

      <button
        onClick={() => onResize(width, height)}
        className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
      >
        📏 ปรับขนาด
      </button>

      <div className="text-xs text-slate-500">
        <p>💡 เปิดการรักษาสัดส่วนเพื่อปรับขนาดแบบเท่าๆ กัน</p>
      </div>
    </div>
  );
}