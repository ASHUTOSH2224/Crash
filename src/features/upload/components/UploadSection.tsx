import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Upload, Loader2 } from 'lucide-react';

export interface UploadSectionProps {
  files: File[];
  setFiles: (files: File[]) => void;
  isProcessing: boolean;
  onProcessAsync: () => void;
}

const UploadSection: React.FC<UploadSectionProps> = ({
  files,
  setFiles,
  isProcessing,
  onProcessAsync,
}) => {
  return (
    <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-background/50">
      <CardHeader className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-t-lg">
        <CardTitle className="text-xl font-semibold flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload File
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Select PDF File(s)</label>
          <input
            type="file"
            multiple
            accept="application/pdf"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 file:cursor-pointer cursor-pointer"
          />
          <p className="text-xs text-muted-foreground">Only PDF files are supported (max 25MB each)</p>
        </div>

        <div className="py-2">
          <div className="rounded-xl border bg-muted/20 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-sm">
                {files.length === 0 ? (
                  <div className="text-muted-foreground">No file selected</div>
                ) : (
                  <>
                    <div className="font-medium">{files[0].name}</div>
                    {files.length > 1 && (
                      <div className="text-muted-foreground">+ {files.length - 1} more file(s)</div>
                    )}
                  </>
                )}
              </div>
            </div>
            {files.length > 0 ? (
              <div className="text-xs text-muted-foreground">{(files.reduce((a, f) => a + f.size, 0) / 1024 / 1024).toFixed(2)} MB total</div>
            ) : (
              <Skeleton className="h-4 w-24" />
            )}
          </div>
        </div>

        

        <div className="grid grid-cols-1 gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={isProcessing || files.length === 0}
            className="w-full rounded-xl"
            onClick={onProcessAsync}
          >
            {isProcessing ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing…
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload
              </span>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default UploadSection;


