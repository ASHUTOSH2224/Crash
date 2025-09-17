import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, Package, Calendar, User, Edit2, Trash2 } from 'lucide-react';
import { useProduct } from '@/hooks/useProducts';
import { useUpdateProduct, useValidateUpdateData } from '@/hooks/useUpdateProduct';
import { useDeleteProduct, useDeletionInfo } from '@/hooks/useDeleteProduct';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { FieldValue, ProductUpdateData, Chemical } from '@/types/product';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading, error, refetch } = useProduct(id!);
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { validate } = useValidateUpdateData();
  const { toast } = useToast();
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<ProductUpdateData>({});
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [editChemicals, setEditChemicals] = useState<Chemical[]>([]);

  const { data: deletionInfo } = useDeletionInfo(id!, isDeleteDialogOpen);

  const formatFieldValue = (field: FieldValue | undefined | string) => {
    if (!field) return 'N/A';
    
    // Handle both string values and FieldValue objects
    if (typeof field === 'string') {
      return field || 'N/A';
    }
    
    return field.value || 'N/A';
  };

  // Debug: Log when product data changes
  React.useEffect(() => {
    if (product) {
      console.log('📊 ProductDetail - Product data updated:', {
        id: product.id,
        trade_name: formatFieldValue(product.trade_name),
        grade: formatFieldValue(product.grade),
        packaging: formatFieldValue(product.packaging),
        supplier_id: product.supplier_id,
        updated_at: product.updated_at
      });
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-lg">Loading product details...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{error.message}</span>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => refetch()}
              className="ml-4"
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">Product not found</p>
        <Button 
          variant="outline" 
          onClick={() => navigate('/products')}
          className="mt-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </div>
    );
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const handleEditOpen = () => {
    if (product) {
      // Handle both FieldValue objects and direct string values
      const getFieldValue = (field: FieldValue | string | undefined) => {
        if (!field) return '';
        if (typeof field === 'string') return field;
        return field.value || '';
      };

      const formData = {
        trade_name: getFieldValue(product.trade_name),
        grade: getFieldValue(product.grade),
        packaging: getFieldValue(product.packaging),
      };
      
      console.log('📝 ProductDetail - Opening edit dialog with current data:', {
        product: product,
        formData: formData,
        rawFields: {
          trade_name: product.trade_name,
          grade: product.grade,
          packaging: product.packaging
        }
      });
      
      setEditFormData(formData);
      setFormErrors([]);
      
      // Initialize chemical editing data
      setEditChemicals(product.chemicals ? [...product.chemicals] : []);
      
      setIsEditDialogOpen(true);
    }
  };

  const handleEditSubmit = async () => {
    if (!id || !product) return;
    
    // Clear previous errors
    setFormErrors([]);
    
    // Validate form data
    const validation = validate(editFormData);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      toast({
        title: 'Validation Error',
        description: validation.errors.join(', '),
        variant: 'destructive',
      });
      return;
    }
    
    try {
      // Merge with current product data to preserve ALL fields including chemicals, properties, etc.
      const getFieldValue = (field: FieldValue | string | undefined) => {
        if (!field) return '';
        if (typeof field === 'string') return field;
        return field.value || '';
      };

      // Create a complete update object that preserves all existing data
      const fullUpdateData = {
        ...editFormData, // Include the edited fields
        // Include updated chemicals with Name, INCI Name and CAS Number changes
        chemicals: editChemicals,
        properties: product.properties || [],
        applications: product.applications || [],
        // Preserve supplier_id from original product (not editable)
        supplier_id: product.supplier_id,
        // Preserve other metadata if it exists
        trade_name_value: editFormData.trade_name || getFieldValue(product.trade_name),
      };

      console.log('📊 Original product data:', product);
      console.log('📝 Form data:', editFormData);
      console.log('📤 Sending full update data (preserving all fields):', fullUpdateData);

      const result = await updateProduct.mutateAsync({
        productId: id,
        data: fullUpdateData,
      });
      
      console.log('🎉 ProductDetail - Update completed:', result);
      
      const chemicalUpdatesCount = editChemicals.length;
      const baseMessage = `Product updated successfully. Updated fields: ${result.updatedFields.join(', ')}`;
      const chemicalMessage = chemicalUpdatesCount > 0 ? ` and ${chemicalUpdatesCount} chemical component(s)` : '';
      
      toast({
        title: 'Success',
        description: baseMessage + chemicalMessage,
      });
      
      setIsEditDialogOpen(false);
      setEditFormData({});
    } catch (error) {
      console.error('Update error:', error);
      
      let errorMessage = 'Failed to update product';
      
      if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = (error as { message: string }).message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    
    try {
      await deleteProduct.mutateAsync({
        productId: id,
      });
      
      toast({
        title: 'Success',
        description: `Product "${deletionInfo?.productName || id}" deleted successfully`,
      });
      
      navigate('/products');
    } catch (error) {
      console.error('Delete error:', error);
      
      let errorMessage = 'Failed to delete product';
      
      if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = (error as { message: string }).message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate('/products')}
            className="flex-shrink-0"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {product.trade_name_value || 'Product Details'}
            </h1>
            <p className="text-muted-foreground">ID: {product.id}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={handleEditOpen}
            disabled={updateProduct.isPending}
          >
            <Edit2 className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={deleteProduct.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="mr-2 h-5 w-5" />
              Basic Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Trade Name</label>
              <p className="text-lg font-semibold">{formatFieldValue(product.trade_name)}</p>
            </div>
            
            <Separator />
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Grade</label>
              <p>{formatFieldValue(product.grade)}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Packaging</label>
              <p>{formatFieldValue(product.packaging)}</p>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Supplier ID</label>
              <p className="font-mono text-sm">{product.supplier_id}</p>
            </div>
          </CardContent>
        </Card>

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Metadata
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
              <p>{formatTimestamp(product.updated_at)}</p>
            </div>
            
            <Separator />
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Properties Count</label>
              <Badge variant="secondary">{product.properties?.length || 0}</Badge>
            </div>
            
            <div>
              <label className="text-sm font-medium text-muted-foreground">Applications Count</label>
              <Badge variant="secondary">{product.applications?.length || 0}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chemicals */}
      <Card>
        <CardHeader>
          <CardTitle>Chemical Components</CardTitle>
        </CardHeader>
        <CardContent>
          {product.chemicals && product.chemicals.length > 0 ? (
            <div className="space-y-4">
              {product.chemicals.map((chemical, index) => (
                <div key={index} className="p-4 rounded-lg border bg-muted/50">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Name</label>
                      <p className="font-medium">{formatFieldValue(chemical.name)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">INCI Name</label>
                      <p>{formatFieldValue(chemical.inci_name)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">CAS Number</label>
                      <p className="font-mono text-sm">{formatFieldValue(chemical.casno)}</p>
                    </div>
                  </div>
                  
                  {/* Source Information */}
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <User className="mr-1 h-3 w-3" />
                      Extracted by: {chemical.name.extracted_by} | 
                      Page: {chemical.name.page_no} | 
                      Source: {chemical.name.src_doc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No chemical components found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update the product information below.
            </DialogDescription>
          </DialogHeader>
          
          {formErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-1">
                  {formErrors.map((error, index) => (
                    <div key={index}>{error}</div>
                  ))}
                </div>
              </AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="trade_name">Trade Name</Label>
              <Input
                id="trade_name"
                value={editFormData.trade_name || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, trade_name: e.target.value }))}
                placeholder="Enter trade name"
              />
              <p className="text-xs text-muted-foreground">
                Current: {formatFieldValue(product?.trade_name) || 'N/A'}
              </p>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="grade">Grade</Label>
              <Input
                id="grade"
                value={editFormData.grade || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, grade: e.target.value }))}
                placeholder="Enter grade"
              />
              <p className="text-xs text-muted-foreground">
                Current: {formatFieldValue(product?.grade) || 'N/A'}
              </p>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="packaging">Packaging</Label>
              <Input
                id="packaging"
                value={editFormData.packaging || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, packaging: e.target.value }))}
                placeholder="Enter packaging"
              />
              <p className="text-xs text-muted-foreground">
                Current: {formatFieldValue(product?.packaging) || 'N/A'}
              </p>
            </div>
            
            
            {/* Chemical Components Section */}
            {editChemicals.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-sm font-medium">Chemical Components</h4>
                {editChemicals.map((chemical, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <h5 className="text-sm font-medium text-muted-foreground">
                      Chemical {index + 1}
                    </h5>
                    
                    <div className="grid gap-3">
                      <div className="grid gap-2">
                        <Label htmlFor={`chemical_name_${index}`}>Chemical Name</Label>
                        <Input
                          id={`chemical_name_${index}`}
                          value={chemical.name?.value || ''}
                          onChange={(e) => {
                            const updatedChemicals = [...editChemicals];
                            updatedChemicals[index] = {
                              ...chemical,
                              name: {
                                ...chemical.name,
                                value: e.target.value
                              }
                            };
                            setEditChemicals(updatedChemicals);
                          }}
                          placeholder="Enter chemical name"
                        />
                        <p className="text-xs text-muted-foreground">
                          Current: {chemical.name?.value || 'N/A'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor={`inci_name_${index}`}>INCI Name</Label>
                        <Input
                          id={`inci_name_${index}`}
                          value={chemical.inci_name?.value || ''}
                          onChange={(e) => {
                            const updatedChemicals = [...editChemicals];
                            updatedChemicals[index] = {
                              ...chemical,
                              inci_name: {
                                ...chemical.inci_name,
                                value: e.target.value
                              }
                            };
                            setEditChemicals(updatedChemicals);
                          }}
                          placeholder="Enter INCI name"
                        />
                        <p className="text-xs text-muted-foreground">
                          Current: {chemical.inci_name?.value || 'N/A'}
                        </p>
                      </div>
                      
                      <div className="grid gap-2">
                        <Label htmlFor={`cas_number_${index}`}>CAS Number</Label>
                        <Input
                          id={`cas_number_${index}`}
                          value={chemical.casno?.value || ''}
                          onChange={(e) => {
                            const updatedChemicals = [...editChemicals];
                            updatedChemicals[index] = {
                              ...chemical,
                              casno: {
                                ...chemical.casno,
                                value: e.target.value
                              }
                            };
                            setEditChemicals(updatedChemicals);
                          }}
                          placeholder="Enter CAS number (e.g., 12345-67-8)"
                          pattern="^\d{2,7}-\d{2}-\d$"
                        />
                        <p className="text-xs text-muted-foreground">
                          Current: {chemical.casno?.value || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={updateProduct.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={updateProduct.isPending}
            >
              {updateProduct.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Product'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-2">
                <p>
                  This action cannot be undone. This will permanently delete the product
                  <strong> "{deletionInfo?.productName || product?.trade_name_value || product?.id}"</strong>
                </p>
                {deletionInfo && (
                  <div className="text-sm space-y-1">
                    <p>Last updated: {new Date(deletionInfo.lastUpdated).toLocaleString()}</p>
                    {deletionInfo.dependenciesCount > 0 && (
                      <p className="text-orange-600">
                        Warning: This product has {deletionInfo.dependenciesCount} dependencies
                      </p>
                    )}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteProduct.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteProduct.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteProduct.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Product'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ProductDetail;