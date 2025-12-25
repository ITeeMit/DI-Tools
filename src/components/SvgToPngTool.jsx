import React, { useState, useCallback } from 'react';
import { Upload, FileImage, Download, Loader2, X, FileArchive, Settings2 } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

function SvgToPngTool() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedFiles, setConvertedFiles] = useState([]);

  // Conversion options
  const [useOriginalSize, setUseOriginalSize] = useState(true);
  const [outputWidth, setOutputWidth] = useState(800);
  const [outputHeight, setOutputHeight] = useState(600);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [backgroundColor, setBackgroundColor] = useState('transparent');
  const [customBgColor, setCustomBgColor] = useState('#ffffff');
  const [scaleFactor, setScaleFactor] = useState(1);

  // Check if File System Access API is supported
  const supportsFileSystemAccess = 'showSaveFilePicker' in window;

  // Save file using File System Access API
  const saveFileWithPicker = async (blob, suggestedName) => {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: suggestedName,
        types: [{
          description: 'PNG Image',
          accept: { 'image/png': ['.png'] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('User cancelled save');
        return false;
      }
      console.error('Error saving file:', error);
      throw error;
    }
  };

  // Save ZIP file using File System Access API
  const saveZipWithPicker = async (blob, suggestedName) => {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: suggestedName,
        types: [{
          description: 'ZIP Archive',
          accept: { 'application/zip': ['.zip'] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('User cancelled save');
        return false;
      }
      console.error('Error saving ZIP:', error);
      throw error;
    }
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const validFiles = Array.from(files).filter(f =>
        f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg')
      );
      if (validFiles.length > 0) {
        setSelectedFiles(validFiles);
        setConvertedFiles([]);
      } else {
        alert('กรุณาเลือกไฟล์ SVG เท่านั้น');
      }
    }
  }, []);

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter(f =>
      f.type === 'image/svg+xml' || f.name.toLowerCase().endsWith('.svg')
    );

    if (validFiles.length > 0) {
      setSelectedFiles(validFiles);
      setConvertedFiles([]);
    } else {
      alert('กรุณาเลือกไฟล์ SVG เท่านั้น');
    }
  };

  const convertSvgToPng = async (file) => {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('Starting SVG conversion:', file.name);

        // Read SVG file content
        const svgText = await file.text();

        // Create a blob URL from SVG content
        const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);

        // Create an image element
        const img = new Image();

        img.onload = () => {
          try {
            console.log('SVG loaded, original size:', img.width, 'x', img.height);

            // Calculate dimensions
            let canvasWidth, canvasHeight;

            if (useOriginalSize) {
              // Use original SVG dimensions
              canvasWidth = img.width * scaleFactor;
              canvasHeight = img.height * scaleFactor;
            } else {
              canvasWidth = outputWidth * scaleFactor;
              canvasHeight = outputHeight * scaleFactor;

              if (maintainAspectRatio && img.width > 0 && img.height > 0) {
                const aspectRatio = img.width / img.height;
                if (aspectRatio > 1) {
                  // Landscape
                  canvasHeight = canvasWidth / aspectRatio;
                } else {
                  // Portrait
                  canvasWidth = canvasHeight * aspectRatio;
                }
              }
            }

            // Create canvas
            const canvas = document.createElement('canvas');
            canvas.width = canvasWidth;
            canvas.height = canvasHeight;
            const ctx = canvas.getContext('2d');

            // Set background color
            if (backgroundColor !== 'transparent') {
              const bgColor = backgroundColor === 'custom' ? customBgColor : backgroundColor;
              ctx.fillStyle = bgColor;
              ctx.fillRect(0, 0, canvasWidth, canvasHeight);
            }

            // Draw SVG to canvas
            ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight);

            console.log('SVG drawn to canvas:', canvasWidth, 'x', canvasHeight);

            // Convert canvas to blob
            canvas.toBlob((blob) => {
              if (blob) {
                const url = URL.createObjectURL(blob);
                const outputFileName = file.name.replace(/\.svg$/i, '.png');

                console.log('PNG blob created:', blob.size, 'bytes');

                // Clean up
                URL.revokeObjectURL(svgUrl);

                resolve({
                  name: outputFileName,
                  blob: blob,
                  url: url,
                  originalName: file.name
                });
              } else {
                reject(new Error('Failed to create PNG blob'));
              }
            }, 'image/png');
          } catch (error) {
            console.error('Canvas conversion error:', error);
            URL.revokeObjectURL(svgUrl);
            reject(error);
          }
        };

        img.onerror = (error) => {
          console.error('Image load error:', error);
          URL.revokeObjectURL(svgUrl);
          reject(new Error('Failed to load SVG image'));
        };

        img.src = svgUrl;
      } catch (error) {
        console.error('SVG conversion error:', error);
        reject(error);
      }
    });
  };

  const handleConvert = async () => {
    if (selectedFiles.length === 0) return;

    setIsConverting(true);
    setConvertedFiles([]);

    try {
      const results = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        console.log(`Converting ${i + 1}/${selectedFiles.length}: ${file.name}`);

        const result = await convertSvgToPng(file);
        results.push(result);
      }

      setConvertedFiles(results);
      console.log('All conversions complete:', results.length, 'files');
    } catch (error) {
      console.error('Conversion error:', error);
      alert('เกิดข้อผิดพลาดในการแปลงไฟล์: ' + (error.message || 'กรุณาลองใหม่อีกครั้ง'));
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownloadAllAsZip = async (useFilePicker = false) => {
    if (convertedFiles.length === 0) return;

    try {
      const zip = new JSZip();

      // Add all converted files to ZIP
      for (const file of convertedFiles) {
        zip.file(file.name, file.blob);
      }

      // Generate ZIP file
      console.log('Generating ZIP file...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      console.log('ZIP created:', zipBlob.size, 'bytes');

      // Download ZIP file
      if (useFilePicker && supportsFileSystemAccess) {
        await saveZipWithPicker(zipBlob, 'svg_to_png_converted.zip');
      } else {
        saveAs(zipBlob, 'svg_to_png_converted.zip');
      }
    } catch (error) {
      console.error('ZIP creation error:', error);
      alert('เกิดข้อผิดพลาดในการสร้างไฟล์ ZIP กรุณาลองใหม่อีกครั้ง');
    }
  };

  // Handle individual file download with optional file picker
  const handleDownloadFile = async (file, useFilePicker = false) => {
    try {
      if (useFilePicker && supportsFileSystemAccess) {
        await saveFileWithPicker(file.blob, file.name);
      } else {
        // Fallback to regular download
        const link = document.createElement('a');
        link.href = file.url;
        link.download = file.name;
        link.click();
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('เกิดข้อผิดพลาดในการดาวน์โหลดไฟล์');
    }
  };

  const handleRemoveFiles = () => {
    setSelectedFiles([]);
    setConvertedFiles([]);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            SVG to PNG Converter
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            แปลงไฟล์ SVG เป็น PNG ได้อย่างง่ายดายและรวดเร็ว
          </p>
        </div>

        {/* Conversion Options */}
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border border-blue-200">
          <div className="flex items-center gap-2 mb-4">
            <Settings2 className="text-blue-600" size={20} />
            <h3 className="text-gray-900 font-bold text-lg">ตั้งค่าการแปลง</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Use Original Size */}
            <div className="md:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useOriginalSize}
                  onChange={(e) => setUseOriginalSize(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">
                  ใช้ขนาดเดิมจาก SVG (Use Original Size)
                </span>
              </label>
            </div>

            {/* Width */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ความกว้าง (Width)
              </label>
              <input
                type="number"
                value={outputWidth}
                onChange={(e) => setOutputWidth(Math.max(1, parseInt(e.target.value) || 800))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                min="1"
                disabled={useOriginalSize}
              />
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ความสูง (Height)
              </label>
              <input
                type="number"
                value={outputHeight}
                onChange={(e) => setOutputHeight(Math.max(1, parseInt(e.target.value) || 600))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                min="1"
                disabled={useOriginalSize || maintainAspectRatio}
              />
            </div>

            {/* Maintain Aspect Ratio */}
            <div className="md:col-span-2">
              <label className={`flex items-center gap-2 ${useOriginalSize ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
                <input
                  type="checkbox"
                  checked={maintainAspectRatio}
                  onChange={(e) => setMaintainAspectRatio(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:cursor-not-allowed"
                  disabled={useOriginalSize}
                />
                <span className="text-sm font-medium text-gray-700">
                  รักษาสัดส่วนภาพ (Maintain Aspect Ratio)
                </span>
              </label>
            </div>

            {/* Scale Factor */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                ขนาดการขยาย (Scale)
              </label>
              <select
                value={scaleFactor}
                onChange={(e) => setScaleFactor(parseFloat(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="1">1x (มาตรฐาน)</option>
                <option value="2">2x (Retina)</option>
                <option value="3">3x (High DPI)</option>
              </select>
            </div>

            {/* Background Color */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                สีพื้นหลัง (Background)
              </label>
              <select
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="transparent">โปร่งใส (Transparent)</option>
                <option value="#ffffff">ขาว (White)</option>
                <option value="#000000">ดำ (Black)</option>
                <option value="custom">กำหนดเอง (Custom)</option>
              </select>
            </div>

            {/* Custom Color Picker */}
            {backgroundColor === 'custom' && (
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  เลือกสีพื้นหลัง
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={customBgColor}
                    onChange={(e) => setCustomBgColor(e.target.value)}
                    className="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customBgColor}
                    onChange={(e) => setCustomBgColor(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="#ffffff"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-8 md:p-12 transition-all duration-200 ${isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400 bg-gray-50'
            }`}
        >
          {selectedFiles.length === 0 ? (
            <div className="text-center">
              <Upload className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-900 font-semibold mb-2 text-lg">
                ลากและวางไฟล์ SVG ที่นี่
              </p>
              <p className="text-gray-600 text-sm mb-4">หรือ</p>
              <label className="inline-block">
                <input
                  type="file"
                  accept=".svg,image/svg+xml"
                  onChange={handleFileSelect}
                  multiple
                  className="hidden"
                />
                <span className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition-colors duration-200 inline-block font-semibold">
                  เลือกไฟล์
                </span>
              </label>
              <p className="text-gray-500 text-xs mt-4">
                รองรับไฟล์: SVG (สามารถเลือกหลายไฟล์พร้อมกัน)
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {selectedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileImage className="text-purple-500 flex-shrink-0" size={24} />
                      <div className="min-w-0 flex-1">
                        <p className="text-gray-900 font-medium text-sm truncate">{file.name}</p>
                        <p className="text-gray-600 text-xs">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm font-semibold text-gray-700">
                    ทั้งหมด {selectedFiles.length} ไฟล์
                  </span>
                  <button
                    onClick={handleRemoveFiles}
                    className="text-gray-600 hover:text-red-600 text-sm font-semibold"
                  >
                    ล้างทั้งหมด
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Convert Button */}
        {selectedFiles.length > 0 && convertedFiles.length === 0 && (
          <button
            onClick={handleConvert}
            disabled={isConverting}
            className="w-full mt-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold text-lg transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isConverting ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                กำลังแปลง... ({convertedFiles.length}/{selectedFiles.length})
              </>
            ) : (
              <>
                แปลงเป็น PNG ({selectedFiles.length} ไฟล์)
              </>
            )}
          </button>
        )}

        {/* Results Section */}
        {convertedFiles.length > 0 && (
          <div className="mt-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-500 rounded-full p-2">
                <FileArchive className="text-white" size={20} />
              </div>
              <h3 className="text-gray-900 font-bold text-lg">แปลงเสร็จสมบูรณ์!</h3>
              <span className="ml-auto bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {convertedFiles.length} ไฟล์
              </span>
            </div>

            {/* Download All as ZIP */}
            {convertedFiles.length > 1 && (
              <div className="space-y-2 mb-4">
                {supportsFileSystemAccess ? (
                  <>
                    <button
                      onClick={() => handleDownloadAllAsZip(true)}
                      className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <FileArchive size={20} />
                      เลือกตำแหน่งบันทึก ZIP ({convertedFiles.length} ไฟล์)
                    </button>
                    <button
                      onClick={() => handleDownloadAllAsZip(false)}
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <Download size={20} />
                      ดาวน์โหลด ZIP ไปที่ Downloads
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleDownloadAllAsZip(false)}
                    className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2"
                  >
                    <FileArchive size={20} />
                    ดาวน์โหลดทั้งหมดเป็น ZIP ({convertedFiles.length} ไฟล์)
                  </button>
                )}
              </div>
            )}

            {/* Individual Files */}
            <div className="mb-4">
              {convertedFiles.length > 1 && (
                <p className="text-gray-700 font-semibold mb-3 text-sm">หรือดาวน์โหลดทีละไฟล์:</p>
              )}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {convertedFiles.map((file, idx) => (
                  <div key={idx} className="bg-white rounded-lg p-3 flex items-center justify-between border border-gray-200">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="bg-green-600 text-white w-8 h-8 rounded flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-gray-900 font-medium text-sm truncate">{file.name}</p>
                        <p className="text-gray-600 text-xs">{formatFileSize(file.blob.size)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      {supportsFileSystemAccess && (
                        <button
                          onClick={() => handleDownloadFile(file, true)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 flex items-center gap-1"
                          title="เลือกตำแหน่งบันทึก"
                        >
                          <FileArchive size={16} />
                          <span className="hidden sm:inline">เลือกที่บันทึก</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadFile(file, false)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 flex items-center gap-1"
                        title="ดาวน์โหลดไปที่ Downloads"
                      >
                        <Download size={16} />
                        <span className="hidden sm:inline">ดาวน์โหลด</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleRemoveFiles}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              แปลงไฟล์อื่น
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default SvgToPngTool;
