# DI Tools

แอปเครื่องมือสำหรับงานข้อมูลและรูปภาพ: แปลง Excel เป็น JSON และเครื่องมือแก้ไขรูป (ตัดภาพ ปรับขนาด กลับด้าน/หมุน ปรับสี/ฟิลเตอร์) ทั้งหมดทำงานบนเบราว์เซอร์ของคุณ

A high-performance Progressive Web Application (PWA) for converting Excel files (XLSX, XLS) to JSON format and editing images client-side. Built with React, Tailwind CSS, and optimized for fast client-side processing.

## Features

### Core Functionality
- **Excel File Upload**: Drag-and-drop or browse to upload Excel files
- **Multi-Sheet Support**: Select one or multiple sheets to convert
- **Data Preview**: Preview your data before conversion with a clean table view
- **Customizable JSON Output**: Multiple formatting options to suit your needs
- **Instant Download**: Download converted JSON files or copy to clipboard

### File Conversion Tools (ใหม่)
- **PDF → PNG**: แปลงไฟล์ PDF เป็นภาพ PNG ทีละหน้า พร้อมดาวน์โหลดทั้งหมดเป็น ZIP หรือดาวน์โหลดรายหน้า
- **PNG/JPG → PDF**: แปลงภาพเป็นไฟล์ PDF แยกตามภาพ
- **Merge PDFs**: รวมไฟล์ PDF หลายไฟล์เป็นไฟล์เดียว
- **Merge images to single PDF**: รวมภาพหลายไฟล์เป็น PDF เดียวแบบหลายหน้า (รองรับ PNG/JPG/JPEG)
- **SVG → PNG**: แปลงไฟล์ SVG เป็น PNG พร้อมตัวเลือกปรับขนาด สีพื้นหลัง และเลือกตำแหน่งบันทึกไฟล์ (รองรับ Chrome/Edge)

### Image Editing Tools (เครื่องมือแก้ไขรูป)
- **อัปโหลดรูปภาพ**: รองรับคลิกเลือกไฟล์หรือลากวาง
- **ตัดภาพ (Crop)**: กำหนดกรอบตัดด้วยตัวเลข/ลากบนแคนวาส แล้วกด Apply
- **ปรับขนาด (Resize)**: ปรับความกว้าง/สูง พร้อมพรีเซ็ตยอดนิยม และตัวเลือกคงอัตราส่วน
- **กลับด้าน & หมุน (Flip & Rotate)**: พลิกซ้าย/ขวา บน/ล่าง และหมุนทีละ 90°
- **ปรับสี & ฟิลเตอร์ (Colors & Filters)**: ปรับ Brightness/Contrast/Saturation และพรีเซ็ต
- **ดาวน์โหลด**: บันทึกผลลัพธ์เป็นภาพ JPEG/PNG (ตามที่ตั้งในโค้ด)
- หมายเหตุ: ฟีเจอร์ “ลบพื้นหลัง” ถูกถอดออกในเวอร์ชันนี้

### PWA Features
- **Offline Ready**: Works without internet connection after first visit
- **Installable**: Install on mobile and desktop devices
- **Fast Performance**: Optimized with service workers and caching
- **Responsive Design**: Works seamlessly on all screen sizes

### Privacy & Security
- **100% Client-Side Processing**: All data processing happens in your browser
- **No Server Upload**: Your files never leave your device
- **Complete Privacy**: No data collection or tracking

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Excel Processing**: SheetJS (xlsx)
- **PWA**: Vite PWA Plugin with Workbox
- **Icons**: Lucide React

## Installation

### Prerequisites
- Node.js 18+ และ npm

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd Tool-Excel-to-Json
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

5. Preview production build:
```bash
npm run preview
```

## Usage

### Converting Excel to JSON

1. **Upload File**: Click or drag-and-drop your Excel file (.xlsx, .xls)
2. **Select Sheets**: Choose which sheets to convert
3. **Configure Options**: Use the sidebar to customize:
   - Trim whitespace
   - Include/exclude empty rows
   - JSON format (array or object)
   - Date format
   - Include sheet names
4. **Preview Data**: Review your data in the preview table
5. **Download**: Click download button or copy to clipboard

### Editing Images (เครื่องมือแก้ไขรูป)
1. ไปที่เมนู “เครื่องมือแก้ไขรูป”
2. อัปโหลดรูปภาพด้วยการคลิกหรือลากวาง
3. เลือกแท็บที่ต้องการ: Crop / Resize / Flip & Rotate / Colors & Filters
4. ปรับค่าตามต้องการ จากนั้นกด Apply (สำหรับ Crop/Transform)
5. กด “ดาวน์โหลด” เพื่อบันทึกรูปผลลัพธ์

### File Conversion Tool (PDF/PNG)
1. ไปที่เมนู "File Conversion Tool" หรือ "SVG to PNG"
2. เลือกโหมดที่ต้องการ:
   - `PDF_TO_PNG` แปลง PDF เป็น PNG
   - `PNG_TO_PDF` แปลงภาพเป็น PDF และสามารถกด "Merge images to single PDF" เพื่อรวมเป็นไฟล์เดียว
   - `MERGE_PDF` รวมหลาย PDF เป็นไฟล์เดียว
3. อัปโหลดไฟล์ด้วยลากวางหรือคลิกเลือก
4. กด "Convert" เพื่อเริ่มแปลง
5. ดาวน์โหลดผลลัพธ์เป็นไฟล์เดี่ยว หรือกด "Download All as ZIP" เมื่อมีหลายไฟล์

### SVG to PNG Converter
1. ไปที่เมนู "SVG to PNG"
2. ตั้งค่าการแปลง:
   - **ใช้ขนาดเดิมจาก SVG**: เลือกเพื่อใช้ขนาดต้นฉบับ (ค่าเริ่มต้น)
   - **กำหนดขนาดเอง**: ยกเลิกการเลือก "ใช้ขนาดเดิม" แล้วกำหนดความกว้าง/ความสูง
   - **Scale**: เลือก 1x, 2x, หรือ 3x สำหรับหน้าจอ Retina/High DPI
   - **สีพื้นหลัง**: เลือกโปร่งใส, ขาว, ดำ, หรือกำหนดสีเอง
3. อัปโหลดไฟล์ SVG (รองรับหลายไฟล์พร้อมกัน)
4. กด "แปลงเป็น PNG" เพื่อเริ่มแปลง
5. เลือกวิธีดาวน์โหลด:
   - **เลือกตำแหน่งบันทึก**: เลือกโฟลเดอร์ที่ต้องการบันทึก (Chrome/Edge เท่านั้น)
   - **ดาวน์โหลดปกติ**: บันทึกไปที่โฟลเดอร์ Downloads

### Configuration Options

#### Data Processing
- **Trim Whitespace**: Remove leading/trailing spaces from data
- **Include Empty Rows**: Keep or remove rows with no data

#### JSON Format
- **Array Format**: `[{...}, {...}]` - Array of objects
- **Object Format**: `{sheetName: [...]}` - Object with sheet names as keys
- **Include Sheet Names**: Add sheet name metadata to output
- **Date Format**: Choose between ISO (YYYY-MM-DD) or US (MM/DD/YYYY)

## Project Structure

```
Tool-Excel-to-Json/
├── public/                 # Static assets
│   ├── mitit256.ico       # Favicon
│   ├── mitit.png          # PWA app icon (used in manifest)
│   └── robots.txt         # SEO robots file
├── src/
│   ├── components/        # React components
│   │   ├── Header.jsx            # App header with navigation
│   │   ├── Sidebar.jsx           # Settings sidebar
│   │   ├── FileUpload.jsx        # File upload component
│   │   ├── SheetSelector.jsx     # Sheet selection UI
│   │   ├── DataPreview.jsx       # Data preview table
│   │   ├── JsonOutput.jsx        # JSON output display
│   │   ├── ErrorAlert.jsx        # Error notification
│   │   ├── LoadingSpinner.jsx    # Loading indicator
│   │   ├── PdfToPngTool.jsx      # เครื่องมือแปลง/รวม PDF และรูปภาพ
│   │   ├── SvgToPngTool.jsx      # เครื่องมือแปลง SVG เป็น PNG
│   │   └── imageTools/           # Image editor components
│   │       ├── ImageEditorTool.tsx
│   │       ├── ImageUpload.tsx
│   │       ├── ImageCanvas.tsx
│   │       ├── CropControls.tsx
│   │       ├── ResizeControls.tsx
│   │       ├── TransformControls.tsx
│   │       └── FilterControls.tsx
│   ├── contexts/          # React contexts
│   │   └── AppContext.jsx        # Global app state
│   ├── utils/             # Utility functions
│   │   ├── excelParser.js        # Excel parsing logic
│   │   └── downloadHelper.js     # Download utilities
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # App entry point
│   └── index.css          # Global styles
├── index.html             # HTML template
├── vite.config.js         # Vite + PWA configuration
├── tailwind.config.js     # Tailwind configuration
└── package.json           # Dependencies
```

## PWA Configuration

The app is configured as a PWA with:
- **Service Worker**: Automatic caching of static assets
- **Offline Support**: Full functionality without internet
- **Install Prompts**: Native install experience on supported devices
- **Web App Manifest**: Defines app metadata and appearance

### Installing the PWA

#### Desktop (Chrome/Edge)
1. Visit the app in your browser
2. Look for the install icon in the address bar
3. Click "Install" to add to your desktop

#### Mobile (iOS Safari)
1. Open the app in Safari
2. Tap the Share button
3. Select "Add to Home Screen"

#### Mobile (Android Chrome)
1. Open the app in Chrome
2. Tap the menu (three dots)
3. Select "Install app" or "Add to Home screen"

## Branding & Icons

- ใช้ไอคอนใหม่: `public/mitit256.ico` (favicon) และ `public/mitit.png` (PWA manifest)
- หาก favicon/ไอคอนไม่อัปเดต ให้ลอง Hard Reload (`Ctrl+F5`) หรือเปิดในโหมด Incognito
- สำหรับ PWA ที่ติดตั้งไว้ อาจต้อง “Remove/Uninstall” แล้ว “Install” ใหม่เพื่อดึง manifest ล่าสุด

## File Size Limits

- Maximum file size: 50MB
- Supported formats: .xlsx, .xls, .xlsm

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Android)

## Performance Optimization

- **Code Splitting**: Optimized bundle sizes
- **Lazy Loading**: Components loaded on demand
- **Service Worker Caching**: Instant load on repeat visits
- **Efficient Excel Parsing**: Streaming and chunked processing
- **Memory Management**: Optimized for large files

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features

1. Create component in `src/components/`
2. Add utility functions in `src/utils/`
3. Update context if needed in `src/contexts/`
4. Import and use in `App.jsx`

## Changelog

### Latest Updates
- **เพิ่ม SVG to PNG Converter**:
  - แปลงไฟล์ SVG เป็น PNG พร้อมตัวเลือกปรับแต่งครบครัน
  - ใช้ขนาดเดิมจาก SVG (ค่าเริ่มต้น) หรือกำหนดขนาดเอง
  - รองรับ Scale Factor (1x, 2x, 3x) สำหรับหน้าจอ Retina
  - เลือกสีพื้นหลัง (โปร่งใส, ขาว, ดำ, หรือกำหนดเอง)
  - รองรับการแปลงหลายไฟล์พร้อมกัน (Batch Conversion)
  - **File System Access API**: เลือกตำแหน่งบันทึกไฟล์ได้ (Chrome/Edge)
  - ดาวน์โหลดทีละไฟล์หรือทั้งหมดเป็น ZIP

### Previous Updates
- เพิ่มเมนู “เครื่องมือแก้ไขรูป” พร้อมแท็บ Crop / Resize / Flip & Rotate / Colors & Filters
- ปรับไอคอนเว็บให้ใช้โลโก้จากเอกสารแนบ (`mitit256.ico`, `mitit.png`)
- เอาแถบ “PWA Ready” ออกจาก Header เพื่อความเรียบง่าย

## Troubleshooting

### File Upload Issues
- Ensure file is valid Excel format (.xlsx, .xls)
- Check file size is under 50MB
- Try a different file to rule out corruption

### Conversion Errors
- Verify Excel file has valid data
- Check sheet names don't contain special characters
- Ensure cells contain supported data types

### PDF/Images/SVG Conversion & Merge
- ตรวจสอบว่ารูปเป็น `PNG/JPG/JPEG` (ไม่รองรับ WebP ในบางเคส)
- สำหรับ SVG: ตรวจสอบว่าไฟล์เป็น SVG ที่ถูกต้อง (MIME type: `image/svg+xml`)
- หากรวมภาพเป็น PDF ไม่สำเร็จ ให้ลองลดขนาดภาพหรือจำนวนภาพต่อครั้ง
- **File System Access API** รองรับเฉพาะ Chrome/Edge - เบราว์เซอร์อื่นจะใช้การดาวน์โหลดปกติ
- กด Refresh แล้วอัปโหลดใหม่ หากเคยแคชด้วย PWA
- Dev server อาจสลับพอร์ตอัตโนมัติ ให้ดู URL ล่าสุดในคอนโซล (เช่น `http://localhost:5175/`)

### PWA Not Installing
- Ensure HTTPS (required for PWA)
- Check browser supports PWA
- Clear browser cache and try again

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Credits

Built with:
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [SheetJS](https://sheetjs.com/)
- [Lucide Icons](https://lucide.dev/)
- [Vite PWA Plugin](https://vite-pwa-org.netlify.app/)

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting section

---

**Made with care for privacy and performance**
