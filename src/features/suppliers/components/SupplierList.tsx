import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, Search, X } from 'lucide-react';
import { useSuppliers, useSupplierSearch, useSupplierSearchMeili } from '@/hooks/useSuppliers';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Supplier } from '@/types/supplier';

const SupplierList: React.FC = () => {
  const navigate = useNavigate();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [searchInput, setSearchInput] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showQuickResults, setShowQuickResults] = React.useState(false);
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error, refetch } = useSuppliers(20);
  const search = useSupplierSearch(searchQuery, 20);
  const quickSearch = useSupplierSearchMeili(searchInput.trim(), 10); // Quick search with small page size
  
  const handleSearch = () => {
    setPageIndex(0);
    setSearchQuery(searchInput);
    setShowQuickResults(false); // Hide quick results when doing final search
    // Keep focus on input after search
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleClear = () => {
    setSearchInput('');
    setSearchQuery('');
    setShowQuickResults(false);
    setPageIndex(0);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  // Handle input changes for quick search
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchInput(value);
    
    // Show quick results when typing (debounced via React Query)
    if (value.trim().length > 2) {
      setShowQuickResults(true);
    } else {
      setShowQuickResults(false);
    }
  };

  // Handle selecting a supplier from quick results
  const handleQuickResultSelect = (supplier: Supplier) => {
    if (supplier.id) {
      navigate(`/suppliers/${supplier.id}`);
    }
  };

  const [pageIndex, setPageIndex] = React.useState(0);
  const totalLoadedPages = data?.pages?.length ?? 0;

  React.useEffect(() => {
    if (pageIndex > Math.max(0, totalLoadedPages - 1)) {
      setPageIndex(Math.max(0, totalLoadedPages - 1));
    }
  }, [totalLoadedPages, pageIndex]);

  const dataset = searchQuery.trim() ? search.data : data;
  const fetchMore = searchQuery.trim() ? search.fetchNextPage : fetchNextPage;
  const moreAvailable = searchQuery.trim() ? search.hasNextPage : hasNextPage;
  const fetchingMore = searchQuery.trim() ? search.isFetchingNextPage : isFetchingNextPage;
  const loading = searchQuery.trim() ? search.isLoading : isLoading;
  const loadError = searchQuery.trim() ? search.error : error;
  const refetchFn = searchQuery.trim() ? search.refetch : refetch;

  const currentPageItems: Supplier[] = (dataset?.pages?.[pageIndex]?.items ?? []).filter((s): s is Supplier => s != null);
  const allItems: Supplier[] = (dataset?.pages?.flatMap(p => p?.items ?? []) ?? []).filter((s): s is Supplier => s != null);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-lg">Loading suppliers...</span>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <Alert variant="destructive" className="max-w-2xl mx-auto">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>{(loadError as Error).message}</span>
          <Button variant="outline" size="sm" onClick={() => refetchFn()} className="ml-4">Retry</Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Suppliers</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage your supplier network and partnerships</p>
        </div>
        <Badge variant="secondary" className="text-sm px-3 py-1.5 rounded-full shadow-sm self-start sm:self-center">{allItems.length} suppliers loaded</Badge>
      </div>

      <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-background/50">
        <CardHeader className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-t-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-xl font-semibold">Supplier Directory</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="whitespace-nowrap rounded-full px-3 py-1">Page {totalLoadedPages === 0 ? 0 : pageIndex + 1} of {Math.max(1, totalLoadedPages)}</Badge>
              <Badge variant="secondary" className="whitespace-nowrap rounded-full px-3 py-1">{currentPageItems.length} on page</Badge>
            </div>
          </div>
          <div className="mt-6">
            <div className="relative">
              {/* Search Container with Glass Effect */}
              <div className="group relative flex items-center bg-gradient-to-r from-background/80 to-background/60 backdrop-blur-sm border border-border/50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 focus-within:border-primary/50 focus-within:shadow-primary/10 focus-within:bg-gradient-to-r focus-within:from-background/90 focus-within:to-background/70">
                {/* Search Icon */}
                <div className="absolute left-4 z-10 transition-colors duration-200">
                  <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary" />
                </div>
                
                {/* Input Field */}
                <input
                  ref={inputRef}
                  className="flex-1 bg-transparent border-0 pl-12 pr-4 py-4 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-0 selection:bg-primary/20"
                  value={searchInput}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  onFocus={() => {
                    if (searchInput.trim().length > 2) {
                      setShowQuickResults(true);
                    }
                  }}
                  onBlur={() => {
                    // Delay hiding to allow clicking on quick results
                    setTimeout(() => setShowQuickResults(false), 200);
                  }}
                  placeholder="Search suppliers by name, company, or location..."
                  autoComplete="off"
                  spellCheck="false"
                />
                
                {/* Action Buttons Container */}
                <div className="flex items-center gap-1 pr-2">
                  {/* Clear Button */}
                  {(searchInput || searchQuery) && (
                    <Button
                      onClick={handleClear}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 rounded-full hover:bg-muted/50 transition-all duration-200"
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </Button>
                  )}
                  
                  {/* Search Button */}
                  <Button
                    onClick={handleSearch}
                    size="sm"
                    disabled={loading && searchQuery.trim() !== ''}
                    className="h-9 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all duration-200 font-medium disabled:opacity-50"
                  >
                    {loading && searchQuery.trim() !== '' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Search className="h-4 w-4 sm:hidden" />
                        <span className="hidden sm:inline">Search</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
              
              {/* Quick Search Results Dropdown */}
              {showQuickResults && searchInput.trim().length > 2 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-2 bg-background border border-border/50 rounded-xl shadow-xl max-h-80 overflow-y-auto">
                  {quickSearch.isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      <span className="ml-2 text-sm text-muted-foreground">Searching...</span>
                    </div>
                  ) : quickSearch.error ? (
                    <div className="p-4 text-sm text-destructive">
                      Search error: {(quickSearch.error as Error).message}
                    </div>
                  ) : (
                    <>
                      {(() => {
                        const quickResults = quickSearch.data?.pages?.[0]?.items || [];
                        return quickResults.length > 0 ? (
                          <>
                            <div className="p-3 border-b border-border/30 bg-muted/20">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-muted-foreground">Quick Results (Meilisearch)</span>
                                <Badge variant="secondary" className="text-xs">{quickResults.length} found</Badge>
                              </div>
                            </div>
                            <div className="py-2">
                              {quickResults.map((supplier, index) => (
                                <div
                                  key={supplier.id || index}
                                  onClick={() => handleQuickResultSelect(supplier)}
                                  className="px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors border-b border-border/20 last:border-b-0"
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="min-w-0 flex-1">
                                      <div className="font-medium text-sm truncate">
                                        {supplier.company_name_value || supplier.company_names?.value || (supplier as unknown as { company_name?: string }).company_name || '—'}
                                      </div>
                                      {supplier.addresses && supplier.addresses[0]?.value && (
                                        <div className="text-xs text-muted-foreground truncate mt-1">
                                          📍 {supplier.addresses[0].value}
                                        </div>
                                      )}
                                      {supplier.phone_numbers && supplier.phone_numbers[0]?.value && (
                                        <div className="text-xs text-muted-foreground mt-1">
                                          📞 {supplier.phone_numbers[0].value}
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex-shrink-0 ml-3">
                                      <div className="text-xs text-primary">View →</div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="p-3 border-t border-border/30 bg-muted/10">
                              <button
                                onClick={handleSearch}
                                className="w-full text-xs text-center text-primary hover:text-primary/80 font-medium"
                              >
                                Press Enter or click Search for complete results with pagination
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-6 text-center">
                            <div className="text-sm text-muted-foreground">No suppliers found for "{searchInput}"</div>
                            <button
                              onClick={handleSearch}
                              className="mt-2 text-xs text-primary hover:text-primary/80"
                            >
                              Try comprehensive search instead
                            </button>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </div>
              )}
              
              {/* Search Hints - Responsive */}
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {searchQuery && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full">
                    <span className="w-1 h-1 bg-primary rounded-full animate-pulse"></span>
                    <span className="font-medium">Full Search Active</span>
                  </div>
                )}
                {showQuickResults && searchInput.trim().length > 2 && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-600 rounded-full">
                    <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="font-medium">Quick Search (Meilisearch)</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px] sm:min-w-[240px] px-2 sm:px-4">Company</TableHead>
                  <TableHead className="min-w-[220px] sm:min-w-[260px] px-2 sm:px-4">Address</TableHead>
                  <TableHead className="min-w-[140px] sm:min-w-[160px] px-2 sm:px-4">Phone</TableHead>
                  <TableHead className="min-w-[120px] sm:min-w-[160px] text-right px-2 sm:px-4">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentPageItems.map((s, idx) => {
                  const address = s.addresses && s.addresses[0]?.value;
                  const phone = s.phone_numbers && s.phone_numbers[0]?.value;
                  const updated = s.updated_at ? new Date(s.updated_at).toLocaleDateString() : 'N/A';
                  return (
                    <TableRow 
                      key={s.id ?? `supplier-${idx}`} 
                      className="cursor-pointer hover:bg-muted/30 transition-colors" 
                      onClick={() => s.id && navigate(`/suppliers/${s.id}`)}
                    >
                      <TableCell className="font-medium px-2 sm:px-4 py-3">{s.company_name_value || s.company_names?.value || (s as unknown as { company_name?: string }).company_name || '—'}</TableCell>
                      <TableCell className="truncate max-w-[280px] sm:max-w-[360px] px-2 sm:px-4 py-3" title={address}>{address || '—'}</TableCell>
                      <TableCell className="px-2 sm:px-4 py-3">{phone || '—'}</TableCell>
                      <TableCell className="text-right px-2 sm:px-4 py-3 text-sm">{updated}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination controls */}
          <div className="pt-6 flex items-center justify-between border-t bg-gradient-to-r from-muted/20 to-muted/5 rounded-b-lg -mx-6 px-6 py-4 mt-6">
            <div className="text-sm text-muted-foreground font-medium">Total loaded: {allItems.length}</div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pageIndex === 0}
                onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                className="rounded-full shadow-sm hover:shadow-md transition-all duration-200"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={fetchingMore || (!moreAvailable && pageIndex >= totalLoadedPages - 1)}
                onClick={async () => {
                  const isLastLoadedPage = pageIndex >= totalLoadedPages - 1;
                  if (isLastLoadedPage) {
                    if (moreAvailable) {
                      await fetchMore();
                      setPageIndex((prev) => prev + 1);
                    }
                  } else {
                    setPageIndex((prev) => prev + 1);
                  }
                }}
                className="rounded-full shadow-sm hover:shadow-md transition-all duration-200"
              >
                {fetchingMore ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Next'
                )}
              </Button>
            </div>
          </div>

          {allItems.length === 0 && (
            <div className="text-center py-12"><p className="text-muted-foreground text-lg">No suppliers found</p></div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplierList;


