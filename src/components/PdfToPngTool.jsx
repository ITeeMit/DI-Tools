import React, { useState, useCallback, useEffect } from 'react';
import { Upload, FileText, Image, Download, Loader2, X, FileArchive } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';

function PdfToPngTool() {
  const [conversionMode, setConversionMode] = useState('PDF_TO_PNG');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedFile, setConvertedFile] = useState(null);
  const [convertedPages, setConvertedPages] = useState([]);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    // Configure PDF.js worker using Vite URL import
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;
  }, []);

  const acceptedFormats = conversionMode === 'PDF_TO_PNG' ? '.pdf' : '.png,.jpg,.jpeg';
  const outputFormat = conversionMode === 'PDF_TO_PNG' ? 'PNG' : 'PDF';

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
      const file = files[0];
      const isValidFile = conversionMode === 'PDF_TO_PNG' 
        ? file.type === 'application/pdf'
        : file.type.startsWith('image/');
      
      if (isValidFile) {
        setSelectedFile(file);
        setConvertedFile(null);
        setConvertedPages([]);
      } else {
        alert(`Please select a valid ${conversionMode === 'PDF_TO_PNG' ? 'PDF' : 'image'} file`);
      }
    }
  }, [conversionMode]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setConvertedFile(null);
      setConvertedPages([]);
    }
  };

  const convertPdfToPng = async (file) => {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('Starting PDF conversion...');
        const arrayBuffer = await file.arrayBuffer();
        console.log('ArrayBuffer created:', arrayBuffer.byteLength, 'bytes');
        
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;
        console.log('PDF loaded, pages:', numPages);
        
        setTotalPages(numPages);
        const convertedPages = [];

        // Convert all pages
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          console.log(`Converting page ${pageNum}/${numPages}`);

          const scale = 2.0; // Higher scale for better quality
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const renderContext = {
            canvasContext: context,
            viewport: viewport
          };

          await page.render(renderContext).promise;
          console.log(`Page ${pageNum} rendered to canvas`);

          // Convert canvas to blob
          const blob = await new Promise((resolveBlob) => {
            canvas.toBlob((blob) => {
              resolveBlob(blob);
            }, 'image/png');
          });

          if (blob) {
            const url = URL.createObjectURL(blob);
            convertedPages.push({
              pageNum,
              blob,
              url,
              name: `page_${pageNum.toString().padStart(3, '0')}.png`
            });
            console.log(`Page ${pageNum} blob created:`, blob.size, 'bytes');
          }
        }

        resolve({ pages: convertedPages, totalPages: numPages });
      } catch (error) {
        console.error('PDF conversion error:', error);
        reject(error);
      }
    });
  };

  const convertImageToPdf = async (file) => {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('Starting image to PDF conversion...');
        const img = new window.Image();
        const reader = new FileReader();

        reader.onerror = (error) => {
          console.error('FileReader error:', error);
          reject(error);
        };

        reader.onload = (e) => {
          img.onerror = (error) => {
            console.error('Image load error:', error);
            reject(new Error('Failed to load image'));
          };

          img.onload = () => {
            try {
              console.log('Image loaded:', img.width, 'x', img.height);
              
              // Create PDF with image dimensions
              const imgWidth = img.width;
              const imgHeight = img.height;
              
              // Calculate PDF page size (convert pixels to mm)
              // A4 is 210 x 297 mm, but we'll use image aspect ratio
              const aspectRatio = imgWidth / imgHeight;
              let pdfWidth, pdfHeight;
              
              // Fit to A4 size while maintaining aspect ratio
              if (aspectRatio > 1) {
                // Landscape
                pdfWidth = 297;
                pdfHeight = 297 / aspectRatio;
              } else {
                // Portrait
                pdfWidth = 210 * aspectRatio;
                pdfHeight = 210;
              }
              
              // Create PDF
              const pdf = new jsPDF({
                orientation: aspectRatio > 1 ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
              });
              
              // Add image to PDF
              pdf.addImage(
                e.target.result,
                'PNG',
                0,
                0,
                pdfWidth,
                pdfHeight,
                undefined,
                'FAST'
              );
              
              console.log('PDF created successfully');
              
              // Convert PDF to blob
              const pdfBlob = pdf.output('blob');
              const url = URL.createObjectURL(pdfBlob);
              
              console.log('PDF blob created:', pdfBlob.size, 'bytes');
              resolve({ url, blob: pdfBlob });
            } catch (error) {
              console.error('PDF creation error:', error);
              reject(error);
            }
          };
          img.src = e.target.result;
        };

        reader.readAsDataURL(file);
      } catch (error) {
        console.error('Image conversion error:', error);
        reject(error);
      }
    });
  };

  const handleConvert = async () => {
    if (!selectedFile) return;

    setIsConverting(true);
    setConvertedPages([]);
    setTotalPages(0);
    
    try {
      if (conversionMode === 'PDF_TO_PNG') {
        const result = await convertPdfToPng(selectedFile);
        setConvertedPages(result.pages);
        setTotalPages(result.totalPages);
        
        // If only one page, set as single file
        if (result.pages.length === 1) {
          const outputFileName = selectedFile.name.replace(/\.pdf$/i, '.png');
          setConvertedFile({
            name: outputFileName,
            url: result.pages[0].url,
            size: result.pages[0].blob.size
          });
        }
      } else {
        const result = await convertImageToPdf(selectedFile);
        const outputFileName = selectedFile.name.replace(/\.[^/.]+$/, '.pdf');
        setConvertedFile({
          name: outputFileName,
          url: result.url,
          size: result.blob?.size || selectedFile.size
        });
      }
    } catch (error) {
      console.error('Conversion error:', error);
      let errorMessage = 'Error converting file. ';
      if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Please make sure the file is valid and try again.';
      }
      alert(errorMessage);
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownloadAllAsZip = async () => {
    if (convertedPages.length === 0) return;

    try {
      const zip = new JSZip();
      const baseFileName = selectedFile.name.replace(/\.pdf$/i, '');

      // Add all converted pages to ZIP
      for (const page of convertedPages) {
        zip.file(page.name, page.blob);
      }

      // Generate ZIP file
      console.log('Generating ZIP file...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      console.log('ZIP created:', zipBlob.size, 'bytes');

      // Download ZIP file
      saveAs(zipBlob, `${baseFileName}_pages.zip`);
    } catch (error) {
      console.error('ZIP creation error:', error);
      alert('Error creating ZIP file. Please try again.');
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setConvertedFile(null);
    setConvertedPages([]);
    setTotalPages(0);
  };

  const handleModeChange = (mode) => {
    setConversionMode(mode);
    setSelectedFile(null);
    setConvertedFile(null);
    setConvertedPages([]);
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
            File Conversion Tool
          </h1>
          <p className="text-gray-600 text-sm md:text-base">
            Convert your files quickly and easily
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex gap-3 mb-8 bg-gray-100 p-1.5 rounded-xl">
          <button
            onClick={() => handleModeChange('PDF_TO_PNG')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              conversionMode === 'PDF_TO_PNG'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <FileText size={20} />
            <span className="hidden sm:inline">PDF to PNG</span>
            <span className="sm:hidden">PDF→PNG</span>
          </button>
          <button
            onClick={() => handleModeChange('PNG_TO_PDF')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              conversionMode === 'PNG_TO_PDF'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-200'
            }`}
          >
            <Image size={20} />
            <span className="hidden sm:inline">PNG to PDF</span>
            <span className="sm:hidden">PNG→PDF</span>
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-8 md:p-12 transition-all duration-200 ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400 bg-gray-50'
          }`}
        >
          {!selectedFile ? (
            <div className="text-center">
              <Upload className="mx-auto mb-4 text-gray-400" size={48} />
              <p className="text-gray-900 font-semibold mb-2 text-lg">
                Drag & drop your {conversionMode === 'PDF_TO_PNG' ? 'PDF' : 'image'} file here
              </p>
              <p className="text-gray-600 text-sm mb-4">or</p>
              <label className="inline-block">
                <input
                  type="file"
                  accept={acceptedFormats}
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <span className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer transition-colors duration-200 inline-block font-semibold">
                  Browse Files
                </span>
              </label>
              <p className="text-gray-500 text-xs mt-4">
                Supported formats: {conversionMode === 'PDF_TO_PNG' ? 'PDF' : 'PNG, JPG, JPEG'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg p-4 flex items-center justify-between border border-gray-200">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {conversionMode === 'PDF_TO_PNG' ? (
                  <FileText className="text-red-500 flex-shrink-0" size={32} />
                ) : (
                  <Image className="text-green-500 flex-shrink-0" size={32} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-gray-900 font-semibold truncate">{selectedFile.name}</p>
                  <p className="text-gray-600 text-sm">{formatFileSize(selectedFile.size)}</p>
                </div>
              </div>
              <button
                onClick={handleRemoveFile}
                className="text-gray-400 hover:text-red-500 transition-colors ml-2 flex-shrink-0"
              >
                <X size={24} />
              </button>
            </div>
          )}
        </div>

        {/* Convert Button */}
        {selectedFile && convertedPages.length === 0 && !convertedFile && (
          <button
            onClick={handleConvert}
            disabled={isConverting}
            className="w-full mt-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 rounded-xl font-bold text-lg transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isConverting ? (
              <>
                <Loader2 className="animate-spin" size={24} />
                Converting{totalPages > 0 ? ` (${convertedPages.length}/${totalPages} pages)` : '...'}                
              </>
            ) : (
              <>
                Convert to {outputFormat}
              </>
            )}
          </button>
        )}

        {/* Multi-page Results Section */}
        {convertedPages.length > 1 && (
          <div className="mt-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-500 rounded-full p-2">
                <FileArchive className="text-white" size={20} />
              </div>
              <h3 className="text-gray-900 font-bold text-lg">Conversion Complete!</h3>
              <span className="ml-auto bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {convertedPages.length} Pages
              </span>
            </div>
            
            {/* Download All as ZIP */}
            <button
              onClick={handleDownloadAllAsZip}
              className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white py-3 rounded-lg font-semibold transition-colors duration-200 flex items-center justify-center gap-2 mb-4"
            >
              <FileArchive size={20} />
              Download All as ZIP ({convertedPages.length} files)
            </button>

            {/* Individual Pages */}
            <div className="mb-4">
              <p className="text-gray-700 font-semibold mb-3 text-sm">Or download individual pages:</p>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {convertedPages.map((page) => (
                  <div key={page.pageNum} className="bg-white rounded-lg p-3 flex items-center justify-between border border-gray-200">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="bg-blue-600 text-white w-8 h-8 rounded flex items-center justify-center text-sm font-bold">
                        {page.pageNum}
                      </div>
                      <div>
                        <p className="text-gray-900 font-medium text-sm">{page.name}</p>
                        <p className="text-gray-600 text-xs">{formatFileSize(page.blob.size)}</p>
                      </div>
                    </div>
                    <a
                      href={page.url}
                      download={page.name}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors duration-200 flex items-center gap-1"
                    >
                      <Download size={16} />
                      <span className="hidden sm:inline">Download</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleRemoveFile}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Convert Another File
            </button>
          </div>
        )}

        {/* Single File Results Section */}
        {convertedFile && convertedPages.length <= 1 && (
          <div className="mt-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-green-500 rounded-full p-2">
                <Download className="text-white" size={20} />
              </div>
              <h3 className="text-gray-900 font-bold text-lg">Conversion Complete!</h3>
            </div>
            
            <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
              <p className="text-gray-900 font-semibold truncate">{convertedFile.name}</p>
              <p className="text-gray-600 text-sm">{formatFileSize(convertedFile.size)}</p>
            </div>

            <a
              href={convertedFile.url}
              download={convertedFile.name}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold text-center transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <Download size={20} />
              Download Converted File
            </a>

            <button
              onClick={handleRemoveFile}
              className="w-full mt-3 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg font-semibold transition-colors duration-200"
            >
              Convert Another File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PdfToPngTool;
