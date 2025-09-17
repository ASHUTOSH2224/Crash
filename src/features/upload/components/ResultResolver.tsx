import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

type Choice = 'new' | 'original' | 'both';

export interface DuplicateItem {
  id: string;
  label: string;
  context?: string;
}

export interface ResultResolverProps {
  supplierDuplicates: DuplicateItem[];
  productDuplicates: DuplicateItem[];
  onResolve: (choices: Record<string, Choice>) => void;
}

const ResultResolver: React.FC<ResultResolverProps> = ({
  supplierDuplicates,
  productDuplicates,
  onResolve,
}) => {
  const [choices, setChoices] = React.useState<Record<string, Choice>>({});

  const setChoice = (id: string, value: Choice) => {
    setChoices((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Extracted Data + Issues</h2>
      </div>
      <ScrollArea className="h-80 w-full rounded-xl border bg-muted/20 p-4">
        <div className="space-y-6 text-sm">
          <div>
            <h3 className="font-medium mb-2">Supplier</h3>
            <ul className="space-y-2">
              {supplierDuplicates.length === 0 && (
                <li className="text-muted-foreground">No supplier issues detected.</li>
              )}
              {supplierDuplicates.map((d) => (
                <li key={d.id} className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium">{d.label}</div>
                    {d.context && <div className="text-muted-foreground">{d.context}</div>}
                  </div>
                  <div className="shrink-0 grid grid-cols-3 gap-3 text-xs">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`s-${d.id}`} onChange={() => setChoice(d.id, 'new')} />
                      Keep new
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`s-${d.id}`} onChange={() => setChoice(d.id, 'original')} />
                      Keep original
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`s-${d.id}`} onChange={() => setChoice(d.id, 'both')} />
                      Keep both
                    </label>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium mb-2">Products</h3>
            <ul className="space-y-2">
              {productDuplicates.length === 0 && (
                <li className="text-muted-foreground">No product issues detected.</li>
              )}
              {productDuplicates.map((d) => (
                <li key={d.id} className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium">{d.label}</div>
                    {d.context && <div className="text-muted-foreground">{d.context}</div>}
                  </div>
                  <div className="shrink-0 grid grid-cols-3 gap-3 text-xs">
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`p-${d.id}`} onChange={() => setChoice(d.id, 'new')} />
                      Keep new
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`p-${d.id}`} onChange={() => setChoice(d.id, 'original')} />
                      Keep original
                    </label>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input type="radio" name={`p-${d.id}`} onChange={() => setChoice(d.id, 'both')} />
                      Keep both
                    </label>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ScrollArea>

      <div className="flex justify-center">
        <Button className="rounded-lg" onClick={() => onResolve(choices)}>Resolve</Button>
      </div>
    </div>
  );
};

export default ResultResolver;


