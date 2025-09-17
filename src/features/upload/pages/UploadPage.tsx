import React from 'react';
import { uploadManager } from '@/lib/UploadManager';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { UploadResponseBody } from '@/types/upload';
import UploadSection from '../components/UploadSection';

const UploadPage: React.FC = () => {
  const [file, setFile] = React.useState<File | null>(null);
  const [autoMerge] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<UploadResponseBody | null>(null);
  const taskIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const unsubscribe = uploadManager.subscribe((s) => {
      setIsUploading(s.status === 'uploading' || s.status === 'accepted' || s.status === 'processing');
      if (s.taskId) taskIdRef.current = s.taskId;
      if (s.status === 'completed' && s.result) setResult(s.result);
      if (s.status === 'error' && s.error) setError(s.error);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6 lg:space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Upload</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2">Upload and process a PDF brochure</p>
        </div>
        
        <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-background/50 p-6">
            {error && (
              <Alert variant="destructive" className="mb-6 rounded-xl">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {message && (
              <Alert className="mb-6 rounded-xl border-green-200 bg-green-50 text-green-800">
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}
            <UploadSection
              files={file ? [file] : []}
              setFiles={(files) => setFile(files[0] ?? null)}
              isProcessing={isUploading}
              onProcessAsync={async () => {
                if (!file) return;
                setError(null);
                setMessage(null);
                setResult(null);
                setIsUploading(true);
                // Start upload in background via manager
                uploadManager.start(file, autoMerge);
              }}
            />

            {/* No separate processing section; the Upload button shows spinner */}

            {/* Live updates hidden per request */}
        </Card>
      </div>
    </div>
  );
};

export default UploadPage;


