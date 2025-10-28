import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorDisplay = ({ message }) => {
  if (!message) return null;
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-red-800 text-sm">
      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};

export default ErrorDisplay;