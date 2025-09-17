import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, Search, X } from 'lucide-react';
import { useProducts, useProductSearch, useProductSearchByCas, useProductSearchByChemicalName } from '@/hooks/useProducts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/types/product';

const ProductList: React.FC = () => {
  const navigate = useNavigate();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch,
  } = useProducts(20);
  const [searchInput, setSearchInput] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const handleSearch = () => {
    setPageIndex(0);
    setSearchQuery(searchInput);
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
    setPageIndex(0);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };
  const CAS_REGEX = /^(\d{2,7}-\d{2}-\d{1,2})$/; // CAS format: 2-7 digits, dash, 2 digits, dash, 1-2 digits
  const trimmed = searchQuery.trim();
  const casMatch = CAS_REGEX.test(trimmed);
  const chemPrefix = 'name:';
  
  // Chemical name detection: 
  // 1. Starts with 'name:' prefix, OR
  // 2. Contains letters and is not a CAS number, AND either:
  //    - Has spaces (multi-word names like "Sodium Chloride")
  //    - Has commas or hyphens (like "2,2-Dimethylbutane") 
  //    - Is a single word with letters (like "Khadir", "Chitrak")
  const hasLetters = /[a-zA-Z]/.test(trimmed);
  const hasSpaces = /\s/.test(trimmed);
  const hasCommasOrHyphens = /[,-]/.test(trimmed);
  const isSingleWordWithLetters = hasLetters && !hasSpaces && !hasCommasOrHyphens && !casMatch;
  const isChemName = trimmed.toLowerCase().startsWith(chemPrefix) || 
                     (!casMatch && hasLetters && (hasSpaces || hasCommasOrHyphens || isSingleWordWithLetters));
  const chemName = trimmed.toLowerCase().startsWith(chemPrefix) ? trimmed.slice(chemPrefix.length).trim() : trimmed;
  const isCasSearch = casMatch;
  
  
  // For regular text search (not CAS, not chemical name)
  const isRegularSearch = !isCasSearch && !isChemName && trimmed.length > 0;
  const query = isRegularSearch ? searchQuery : '';
  const casQuery = isCasSearch ? searchQuery : '';
  const chemQuery = isChemName ? chemName : '';
  
  // Debug logging for search detection
  if (trimmed.length > 0) {
    console.log('🔍 Search Detection Debug:', {
      searchQuery: trimmed,
      hasLetters,
      hasSpaces,
      hasCommasOrHyphens,
      isSingleWordWithLetters,
      casMatch,
      isCasSearch,
      isChemName,
      isRegularSearch,
      mode: isCasSearch ? 'cas' : (isChemName ? 'chem' : (isRegularSearch ? 'search' : 'list')),
      queries: { query, casQuery, chemQuery }
    });
  }
  
  const search = useProductSearch(query, 20);
  const searchCas = useProductSearchByCas(casQuery, 20);
  const searchChem = useProductSearchByChemicalName(chemQuery, 20);

  // Determine search mode
  const mode = isCasSearch ? 'cas' : (isChemName ? 'chem' : (isRegularSearch ? 'search' : 'list'));

  // Track which loaded page index is currently displayed
  const [pageIndex, setPageIndex] = React.useState(0);

  // Keep pageIndex in range if the data set shrinks/changes
  React.useEffect(() => {
    const pages = (mode === 'cas' ? searchCas.data?.pages : (mode === 'chem' ? searchChem.data?.pages : (mode === 'search' ? search.data?.pages : data?.pages))) ?? [];
    const maxIndex = Math.max(0, pages.length - 1);
    if (pageIndex > maxIndex) {
      setPageIndex(maxIndex);
    }
  }, [data?.pages, search.data?.pages, searchCas.data?.pages, searchChem.data?.pages, pageIndex, mode]);
  const dataset = mode === 'cas' ? searchCas.data : mode === 'chem' ? searchChem.data : mode === 'search' ? search.data : data;
  const fetchMore = mode === 'cas' ? searchCas.fetchNextPage : mode === 'chem' ? searchChem.fetchNextPage : mode === 'search' ? search.fetchNextPage : fetchNextPage;
  const moreAvailable = mode === 'cas' ? searchCas.hasNextPage : mode === 'chem' ? searchChem.hasNextPage : mode === 'search' ? search.hasNextPage : hasNextPage;
  const fetchingMore = mode === 'cas' ? searchCas.isFetchingNextPage : mode === 'chem' ? searchChem.isFetchingNextPage : mode === 'search' ? search.isFetchingNextPage : isFetchingNextPage;
  const loading = mode === 'cas' ? searchCas.isLoading : mode === 'chem' ? searchChem.isLoading : mode === 'search' ? search.isLoading : isLoading;
  const loadError = mode === 'cas' ? searchCas.error : mode === 'chem' ? searchChem.error : mode === 'search' ? search.error : error;
  const refetchFn = mode === 'cas' ? searchCas.refetch : mode === 'chem' ? searchChem.refetch : mode === 'search' ? search.refetch : refetch;

  const totalLoadedPages = dataset?.pages?.length ?? 0;

  // Get all loaded products from the initial data (complete data)
  const allLoadedProducts: Product[] = (data?.pages?.flatMap(page => page?.products ?? []) || [])
    .filter((p): p is Product => p != null);

  // Get search results
  const searchResults: Product[] = (dataset?.pages?.[pageIndex]?.products ?? [])
    .filter((p): p is Product => p != null);

  // Merge search results with loaded data to show complete information
  const currentPageProducts: Product[] = searchResults.map(searchProduct => {
    // Find the complete product data from loaded products
    const completeProduct = allLoadedProducts.find(loaded => loaded.id === searchProduct.id);
    
    if (completeProduct) {
      // Merge search result with complete data, prioritizing complete data
      return {
        ...searchProduct, // Search result as base
        ...completeProduct, // Complete data overrides
        // Preserve search-specific fields if needed
        id: searchProduct.id, // Keep search result ID
        updated_at: searchProduct.updated_at, // Keep search result timestamp
      };
    }
    
    // If no complete data found, return search result as-is
    return searchProduct;
  });

  const allProducts: Product[] = (dataset?.pages?.flatMap(page => page?.products ?? []) || [])
    .filter((p): p is Product => p != null)
    .map(searchProduct => {
      // Apply same merging logic for all products
      const completeProduct = allLoadedProducts.find(loaded => loaded.id === searchProduct.id);
      if (completeProduct) {
        return {
          ...searchProduct,
          ...completeProduct,
          id: searchProduct.id,
          updated_at: searchProduct.updated_at,
        };
      }
      return searchProduct;
    });

  const handleProductClick = (productId: string) => {
    navigate(`/products/${productId}`);
  };

  const noDataYet = (dataset?.pages?.length ?? 0) === 0;
  if (loading && noDataYet) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-lg">Loading products...</span>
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
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetchFn()}
            className="ml-4"
          >
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-start lg:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Products</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage and search your product catalog</p>
        </div>
        <Badge variant="secondary" className="text-sm px-3 py-1.5 rounded-full shadow-sm self-start sm:self-center">
          {allProducts.length} products loaded
        </Badge>
      </div>

      <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-background/50">
        <CardHeader className="bg-gradient-to-r from-muted/30 to-muted/10 rounded-t-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-xl font-semibold">Product Catalog</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="whitespace-nowrap rounded-full px-3 py-1">Page {totalLoadedPages === 0 ? 0 : pageIndex + 1} of {Math.max(1, totalLoadedPages)}</Badge>
              <Badge variant="secondary" className="whitespace-nowrap rounded-full px-3 py-1">{currentPageProducts.length} on page</Badge>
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
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search products, CAS (7732-18-5), chemicals (name:Sodium), or general text..."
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
              
              {/* Search Hints - Responsive */}
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                 {(searchQuery && mode !== 'list') && (
                   <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-full">
                     <span className="w-1 h-1 bg-primary rounded-full animate-pulse"></span>
                     <span className="font-medium">
                       {mode === 'cas' ? 'CAS Search' : mode === 'chem' ? 'Chemical Name' : 'Text Search'} Active
                     </span>
                   </div>
                 )}
                  {(searchQuery && mode !== 'list' && currentPageProducts.length > 0) && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-600 rounded-full">
                      <span className="w-1 h-1 bg-green-500 rounded-full animate-pulse"></span>
                      <span className="font-medium">{currentPageProducts.length} results found</span>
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
                  <TableHead className="min-w-[160px] sm:min-w-[180px] px-2 sm:px-4">Name</TableHead>
                  <TableHead className="min-w-[160px] sm:min-w-[180px] px-2 sm:px-4">Trade Name</TableHead>
                  <TableHead className="min-w-[100px] sm:min-w-[140px] px-2 sm:px-4">Grade</TableHead>
                  <TableHead className="min-w-[120px] sm:min-w-[140px] px-2 sm:px-4">CAS</TableHead>
                  <TableHead className="min-w-[80px] sm:min-w-[100px] px-2 sm:px-4">Page</TableHead>
                  <TableHead className="min-w-[120px] sm:min-w-[140px] text-right px-2 sm:px-4">Date Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentPageProducts.map((product, index) => {
                  // Helper function to extract field values (handles both string and FieldValue formats)
                  const getFieldValue = (field: string | { value: string } | null | undefined) => {
                    if (!field) return '';
                    if (typeof field === 'string') return field;
                    return field.value || '';
                  };

                   const firstChemical = product.chemicals && product.chemicals.length > 0 ? product.chemicals[0] : undefined;
                   
                   // Handle both nested chemicals structure and flattened search API structure
                   const cas = firstChemical?.casno?.value || 
                              (product as unknown as { casno?: { value?: string } }).casno?.value || '';
                   
                   const gradeValue = getFieldValue(product.grade);
                   
                   const chemicalName = product.chemicals && product.chemicals.length > 0
                     ? (product.chemicals[0]?.name?.value || '—')
                     : (product as unknown as { name?: { value?: string } }).name?.value || '—';
                   // Extract page number from various sources
                   const getPageNo = () => {
                     // Try to get page number from trade_name field
                     if (product.trade_name && typeof product.trade_name === 'object' && product.trade_name.page_no) {
                       return product.trade_name.page_no;
                     }
                     // Try to get page number from grade field
                     if (product.grade && typeof product.grade === 'object' && product.grade.page_no) {
                       return product.grade.page_no;
                     }
                     // Try to get page number from packaging field
                     if (product.packaging && typeof product.packaging === 'object' && product.packaging.page_no) {
                       return product.packaging.page_no;
                     }
                     // Try to get page number from first chemical
                     if (firstChemical?.name?.page_no) {
                       return firstChemical.name.page_no;
                     }
                     // Try to get page number from flattened search API structure
                     if ((product as unknown as { name?: { page_no?: string } }).name?.page_no) {
                       return (product as unknown as { name?: { page_no?: string } }).name?.page_no || '';
                     }
                     if ((product as unknown as { casno?: { page_no?: string } }).casno?.page_no) {
                       return (product as unknown as { casno?: { page_no?: string } }).casno?.page_no || '';
                     }
                     return '';
                   };
                  const pageNo = getPageNo();
                  const updated = product.updated_at ? new Date(product.updated_at).toLocaleDateString() : 'N/A';
                  return (
                    <TableRow
                      key={product.id ?? `product-${index}`}
                      className="cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => product.id && handleProductClick(product.id)}
                    >
                      <TableCell className="px-2 sm:px-4 py-3">{chemicalName}</TableCell>
                      <TableCell className="font-medium px-2 sm:px-4 py-3">{product.trade_name_value || getFieldValue(product.trade_name) || '—'}</TableCell>
                      <TableCell className="px-2 sm:px-4 py-3">{gradeValue || '—'}</TableCell>
                      <TableCell className="px-2 sm:px-4 py-3 font-mono text-sm">{cas || '—'}</TableCell>
                      <TableCell className="px-2 sm:px-4 py-3 text-sm">{pageNo || '—'}</TableCell>
                      <TableCell className="text-right px-2 sm:px-4 py-3 text-sm">{updated}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination controls */}
          <div className="pt-6 flex items-center justify-between border-t bg-gradient-to-r from-muted/20 to-muted/5 rounded-b-lg -mx-6 px-6 py-4 mt-6">
            <div className="text-sm text-muted-foreground font-medium">Total loaded: {allProducts.length}</div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pageIndex === 0}
                onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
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

          {allProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No products found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductList;