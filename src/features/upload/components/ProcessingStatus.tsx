import React from 'react';
import { Loader2 } from 'lucide-react';

interface ProcessingStatusProps {
  isProcessing: boolean;
  message?: string;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ isProcessing, message }) => {
  if (!isProcessing) return null;
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span>{message ?? 'Processing…'}</span>
    </div>
  );
};

export default ProcessingStatus;


