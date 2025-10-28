import { RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2 } from 'lucide-react';

interface TransformControlsProps {
  flipHorizontal: boolean;
  flipVertical: boolean;
  rotation: number;
  onFlipHorizontal: () => void;
  onFlipVertical: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onApply: () => void;
}

export default function TransformControls({
  flipHorizontal,
  flipVertical,
  rotation,
  onFlipHorizontal,
  onFlipVertical,
  onRotateLeft,
  onRotateRight,
  onApply,
}: TransformControlsProps) {
  const hasChanges = flipHorizontal || flipVertical || rotation !== 0;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-700 mb-3">Flip (พลิก)</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onFlipHorizontal}
            className={`p-4 rounded-lg border-2 transition-all ${
              flipHorizontal
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <FlipHorizontal2 className="w-6 h-6 mx-auto mb-2" />
            <div className="text-sm font-medium">แนวนอน</div>
          </button>
          <button
            onClick={onFlipVertical}
            className={`p-4 rounded-lg border-2 transition-all ${
              flipVertical
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-slate-200 hover:border-slate-300 text-slate-700'
            }`}
          >
            <FlipVertical2 className="w-6 h-6 mx-auto mb-2" />
            <div className="text-sm font-medium">แนวตั้ง</div>
          </button>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-700 mb-3">Rotate (หมุน)</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onRotateLeft}
            className="p-4 rounded-lg border-2 border-slate-200 hover:border-slate-300 text-slate-700 transition-all"
          >
            <RotateCcw className="w-6 h-6 mx-auto mb-2" />
            <div className="text-sm font-medium">หมุนซ้าย 90°</div>
          </button>
          <button
            onClick={onRotateRight}
            className="p-4 rounded-lg border-2 border-slate-200 hover:border-slate-300 text-slate-700 transition-all"
          >
            <RotateCw className="w-6 h-6 mx-auto mb-2" />
            <div className="text-sm font-medium">หมุนขวา 90°</div>
          </button>
        </div>
      </div>

      <div className="p-3 bg-blue-50 rounded-lg">
        <div className="text-sm text-slate-700 space-y-1">
          <div className="flex justify-between">
            <span>พลิกแนวนอน:</span>
            <span className="font-medium">{flipHorizontal ? '✓' : '✗'}</span>
          </div>
          <div className="flex justify-between">
            <span>พลิกแนวตั้ง:</span>
            <span className="font-medium">{flipVertical ? '✓' : '✗'}</span>
          </div>
          <div className="flex justify-between">
            <span>หมุน:</span>
            <span className="font-medium">{rotation}°</span>
          </div>
        </div>
      </div>

      {hasChanges && (
        <button
          onClick={onApply}
          className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
        >
          🔄 นำการเปลี่ยนแปลงไปใช้
        </button>
      )}

      {!hasChanges && (
        <div className="text-center text-sm text-slate-500 py-3">
          เลือกการแปลงที่ต้องการด้านบน
        </div>
      )}

      <div className="text-xs text-slate-500 space-y-1">
        <p>💡 คุณสามารถรวมการพลิกและหมุนได้</p>
        <p>💡 กดปุ่มนำไปใช้เพื่อบันทึกการเปลี่ยนแปลง</p>
      </div>
    </div>
  );
}