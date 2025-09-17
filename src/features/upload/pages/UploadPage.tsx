import React from 'react';
import { uploadService } from '@/api/uploadService';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { UploadResponseBody, CompletedEventData } from '@/types/upload';
import UploadSection from '../components/UploadSection';
import ResultResolver from '../components/ResultResolver';

const UploadPage: React.FC = () => {
  const [file, setFile] = React.useState<File | null>(null);
  const [autoMerge] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<UploadResponseBody | null>(null);
  const [, setSseLogs] = React.useState<string[]>([]);
  const abortRef = React.useRef<AbortController | null>(null);
  // flag removed from UI; retained here only if needed later
  const taskIdRef = React.useRef<string | null>(null);

  // no-op retained for past structure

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
                setSseLogs([]);
                setResult(null);
                const abort = new AbortController();
                abortRef.current = abort;
                setIsUploading(true);
                try {
                  await uploadService.uploadBrochureAsync(
                    file,
                    autoMerge,
                    (evt) => {
                      setSseLogs((prev) => [...prev, `${evt.event}: ${typeof evt.data === 'string' ? evt.data : JSON.stringify(evt.data)}`]);
                      if (evt.event === 'accepted' && typeof evt.data === 'object' && evt.data && 'task_id' in evt.data) {
                        taskIdRef.current = (evt.data as any).task_id as string;
                      }
                      if (evt.event === 'completed' && typeof evt.data === 'object' && evt.data) {
                        const completed = evt.data as CompletedEventData;
                        if (completed.result) {
                          setResult({
                            message: 'Brochure processed successfully',
                            filename: file.name,
                            auto_merge: autoMerge,
                            result: completed.result,
                          });
                        }
                      }
                    },
                    abort.signal,
                  );
                } catch (err) {
                  const msg = (err as Error)?.message || 'Async upload failed.';
                  setError(msg);
                } finally {
                  setIsUploading(false);
                  abortRef.current = null;
                }
              }}
            />

            {/* No separate processing section; the Upload button shows spinner */}

            {result && (
              <div className="mt-8">
                <ResultResolver
                  supplierDuplicates={[]}
                  productDuplicates={[]}
                  onResolve={async (choices) => {
                    try {
                      await uploadService.resolveDuplicates({ choices, source: result.filename });
                      setMessage('Resolution submitted.');
                    } catch {}
                  }}
                />
              </div>
            )}

            {/* Live updates hidden per request */}
        </Card>
      </div>
    </div>
  );
};

export default UploadPage;


