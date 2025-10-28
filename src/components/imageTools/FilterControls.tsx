import { FilterValues } from './types';

interface FilterControlsProps {
  filters: FilterValues;
  onFilterChange: (filters: FilterValues) => void;
}

export default function FilterControls({ filters, onFilterChange }: FilterControlsProps) {
  const presets: Array<{ id: FilterValues['preset']; name: string; icon: string }> = [
    { id: 'none', name: 'ปกติ', icon: '📷' },
    { id: 'vintage', name: 'Vintage', icon: '🎞️' },
    { id: 'grayscale', name: 'ขาวดำ', icon: '⚫' },
    { id: 'warm', name: 'อบอุ่น', icon: '🌅' },
    { id: 'cool', name: 'เย็น', icon: '❄️' },
    { id: 'dramatic', name: 'ดราม่า', icon: '🎭' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-700 mb-3">Preset Filters</h3>
        <div className="grid grid-cols-2 gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onFilterChange({ ...filters, preset: preset.id })}
              className={`p-3 rounded-lg border-2 transition-all ${
                filters.preset === preset.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-700'
              }`}
            >
              <div className="text-2xl mb-1">{preset.icon}</div>
              <div className="text-sm font-medium">{preset.name}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-700 mb-3">Manual Adjustments</h3>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-600 flex items-center gap-1">
                <span>☀️</span> ความสว่าง
              </label>
              <span className="text-sm font-medium text-slate-700">{filters.brightness}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.brightness}
              onChange={(e) =>
                onFilterChange({ ...filters, brightness: Number(e.target.value), preset: 'none' })
              }
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-600 flex items-center gap-1">
                <span>🎭</span> ความคมชัด
              </label>
              <span className="text-sm font-medium text-slate-700">{filters.contrast}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.contrast}
              onChange={(e) =>
                onFilterChange({ ...filters, contrast: Number(e.target.value), preset: 'none' })
              }
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm text-slate-600 flex items-center gap-1">
                <span>💧</span> ความอิ่มตัว
              </label>
              <span className="text-sm font-medium text-slate-700">{filters.saturation}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              value={filters.saturation}
              onChange={(e) =>
                onFilterChange({ ...filters, saturation: Number(e.target.value), preset: 'none' })
              }
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>

      <button
        onClick={() =>
          onFilterChange({ brightness: 100, contrast: 100, saturation: 100, preset: 'none' })
        }
        className="w-full px-4 py-2 text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
      >
        รีเซ็ตฟิลเตอร์
      </button>

      <div className="text-xs text-slate-500 space-y-1">
        <p>💡 ฟิลเตอร์จะแสดงผลแบบ Real-time</p>
        <p>💡 เลือก Preset หรือปรับแต่งด้วยตัวเองได้</p>
      </div>
    </div>
  );
}