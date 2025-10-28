import { CheckSquare, AlignLeft } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const ConversionOptions = () => {
  const { options, updateOptions } = useApp();

  const handleToggle = (key) => {
    updateOptions({ [key]: !options[key] });
  };

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <CheckSquare className="w-5 h-5 text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-900">Conversion Options</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Data Processing Options */}
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.trimWhitespace}
              onChange={() => handleToggle('trimWhitespace')}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">Trim Whitespace</p>
              <p className="text-xs text-gray-500">Remove leading/trailing spaces</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={options.includeEmptyRows}
              onChange={() => handleToggle('includeEmptyRows')}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">Include Empty Rows</p>
              <p className="text-xs text-gray-500">Keep rows with no data</p>
            </div>
          </label>
        </div>

        {/* JSON Format Options */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <AlignLeft className="w-4 h-4 text-primary-600" />
            <p className="text-sm font-semibold text-gray-900">JSON Format</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={options.arrayFormat}
              onChange={() => updateOptions({ arrayFormat: true })}
              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="text-sm text-gray-700">Array Format</p>
              <p className="text-xs text-gray-500">[{`{`}...{`}`}, {`{`}...{`}`}]</p>
            </div>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              checked={!options.arrayFormat}
              onChange={() => updateOptions({ arrayFormat: false })}
              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-2 focus:ring-primary-500"
            />
            <div>
              <p className="text-sm text-gray-700">Object Format</p>
              <p className="text-xs text-gray-500">{`{`}sheet: [...]{`}`}</p>
            </div>
          </label>
        </div>
      </div>

      {/* Date Format */}
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Date format</label>
        <select
          value={options.dateFormat}
          onChange={(e) => updateOptions({ dateFormat: e.target.value })}
          className="w-full input-field text-sm"
        >
          <option value="ISO">ISO (YYYY-MM-DD)</option>
          <option value="US">US (MM/DD/YYYY)</option>
        </select>
      </div>

      {/* Info Section */}
      <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-800 font-medium mb-1">Privacy First</p>
        <p className="text-xs text-blue-700">
          All processing happens locally in your browser. Your data never leaves your device.
        </p>
      </div>
    </div>
  );
};

export default ConversionOptions;