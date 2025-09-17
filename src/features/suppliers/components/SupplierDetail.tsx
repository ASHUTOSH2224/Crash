import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, Calendar, Phone, MapPin, BadgeCheck, Edit2, Trash2 } from 'lucide-react';
import { useSupplier, useSupplierProducts } from '@/hooks/useSuppliers';
import { useUpdateSupplier, useValidateSupplierUpdateData } from '@/hooks/useUpdateSupplier';
import { useDeleteSupplier, useSupplierDeletionInfo } from '@/hooks/useDeleteSupplier';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
import type { SupplierUpdateData } from '@/api/updateSupplierService';

const SupplierDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: supplier, isLoading, error, refetch } = useSupplier(id!);
  const products = useSupplierProducts(id!, 10);
  const updateSupplier = useUpdateSupplier();
  const deleteSupplier = useDeleteSupplier();
  const { validate } = useValidateSupplierUpdateData();
  const { toast } = useToast();
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<SupplierUpdateData>({});
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [editAddresses, setEditAddresses] = useState<Array<{ value: string; [key: string]: unknown }>>([]);
  const [editPhones, setEditPhones] = useState<Array<{ value: string; [key: string]: unknown }>>([]);
  const [editCertifications, setEditCertifications] = useState<Array<{ value: string; [key: string]: unknown }>>([]);

  const { data: deletionInfo } = useSupplierDeletionInfo(id!, isDeleteDialogOpen);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span className="text-lg">Loading supplier details...</span>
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
            <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-4">Retry</Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">Supplier not found</p>
        <Button variant="outline" onClick={() => navigate('/suppliers')} className="mt-4">
          <ArrowLeft className="mr-2 h-4 w-4" />Back to Suppliers
        </Button>
      </div>
    );
  }

  const updated = supplier.updated_at ? new Date(supplier.updated_at).toLocaleString() : 'N/A';

  const handleEditOpen = () => {
    if (supplier) {
      const formData = {
        company_name: supplier.company_name_value || supplier.company_names?.value || (supplier as unknown as { company_name?: string }).company_name || '',
        addresses: supplier.addresses || [],
        phone_numbers: supplier.phone_numbers || [],
        certifications: supplier.certifications || [],
      };
      
      
      setEditFormData(formData);
      setFormErrors([]);
      
      // Initialize editing arrays with current data
      setEditAddresses(supplier.addresses || []);
      setEditPhones(supplier.phone_numbers || []);
      setEditCertifications(supplier.certifications || []);
      
      setIsEditDialogOpen(true);
    }
  };

  const handleEditSubmit = async () => {
    if (!id || !supplier) return;
    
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
      // Create a complete update object that preserves all existing data
      const fullUpdateData = {
        ...editFormData,
        // Include updated addresses, phone numbers, and certifications
        addresses: editAddresses,
        phone_numbers: editPhones,
        certifications: editCertifications,
        // Preserve any other fields that exist in the original supplier
        id: supplier.id,
        updated_at: supplier.updated_at,
      };


      const result = await updateSupplier.mutateAsync({
        supplierId: id,
        data: fullUpdateData,
      });
      
      
      toast({
        title: 'Success',
        description: `Supplier updated successfully. Updated fields: ${result.updatedFields.join(', ')}`,
      });
      
      setIsEditDialogOpen(false);
      setEditFormData({});
    } catch (error) {
      
      let errorMessage = 'Failed to update supplier';
      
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
      await deleteSupplier.mutateAsync({
        supplierId: id,
      });
      
      toast({
        title: 'Success',
        description: `Supplier "${deletionInfo?.supplierName || id}" deleted successfully`,
      });
      
      navigate('/suppliers');
    } catch (error) {
      
      let errorMessage = 'Failed to delete supplier';
      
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
          <Button variant="outline" onClick={() => navigate('/suppliers')} className="flex-shrink-0">
            <ArrowLeft className="mr-2 h-4 w-4" />Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{supplier.company_name_value || supplier.company_names?.value || (supplier as unknown as { company_name?: string }).company_name || 'Supplier'}</h1>
            <p className="text-muted-foreground">ID: {supplier.id}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={handleEditOpen}
            disabled={updateSupplier.isPending}
          >
            <Edit2 className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setIsDeleteDialogOpen(true)}
            disabled={deleteSupplier.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><MapPin className="mr-2 h-5 w-5" />Addresses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(supplier.addresses ?? []).map((a, i) => (
              <div key={i} className="text-sm">{a.value || '—'}</div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><Phone className="mr-2 h-5 w-5" />Phones</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(supplier.phone_numbers ?? []).map((p, i) => (
              <div key={i} className="text-sm">{p.value || '—'}</div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><BadgeCheck className="mr-2 h-5 w-5" />Certifications</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(supplier.certifications ?? []).map((c, i) => (
              <Badge key={i} variant="secondary">{c.value || '—'}</Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center"><Calendar className="mr-2 h-5 w-5" />Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">Last Updated</span>
              <div>{updated}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Products from this Supplier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[220px]">Trade Name</TableHead>
                  <TableHead className="min-w-[160px]">Grade</TableHead>
                  <TableHead className="min-w-[160px]">CAS</TableHead>
                  <TableHead className="min-w-[160px] text-right">Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(products.data?.pages?.flatMap(p => p.items) ?? []).map((prod, i) => {
                  // Helper function to extract field values (handles both string and FieldValue formats)
                  const getFieldValue = (field: string | { value: string } | null | undefined) => {
                    if (!field) return '';
                    if (typeof field === 'string') return field;
                    return field.value || '';
                  };

                  const firstChemical = prod.chemicals && prod.chemicals[0];
                  const cas = firstChemical?.casno?.value || '';
                  const gradeValue = getFieldValue(prod.grade);
                  const updated = prod.updated_at ? new Date(prod.updated_at).toLocaleDateString() : 'N/A';
                  return (
                    <TableRow key={prod.id ?? `prod-${i}`}>
                      <TableCell className="font-medium">{prod.trade_name_value || '—'}</TableCell>
                      <TableCell>{gradeValue || '—'}</TableCell>
                      <TableCell>{cas || '—'}</TableCell>
                      <TableCell className="text-right">{updated}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="pt-4 text-center">
            {products.hasNextPage && (
              <Button variant="outline" size="sm" disabled={products.isFetchingNextPage} onClick={() => products.fetchNextPage()}>
                {products.isFetchingNextPage ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" />Loading...</>) : 'Load more'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Supplier</DialogTitle>
            <DialogDescription>
              Update the supplier information below.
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
              <Label htmlFor="company_name">Company Name</Label>
              <Input
                id="company_name"
                value={editFormData.company_name || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, company_name: e.target.value }))}
                placeholder="Enter company name"
              />
              <p className="text-xs text-muted-foreground">
                Current: {supplier?.company_name_value || supplier?.company_names?.value || (supplier as unknown as { company_name?: string })?.company_name || 'N/A'}
              </p>
            </div>
            
            {/* Addresses Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Addresses</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditAddresses([...editAddresses, { value: '' }])}
                >
                  Add Address
                </Button>
              </div>
              {editAddresses.map((address, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={address.value || ''}
                    onChange={(e) => {
                      const updatedAddresses = [...editAddresses];
                      updatedAddresses[index] = { ...address, value: e.target.value };
                      setEditAddresses(updatedAddresses);
                    }}
                    placeholder="Enter address"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const updatedAddresses = editAddresses.filter((_, i) => i !== index);
                      setEditAddresses(updatedAddresses);
                    }}
                    className="px-3"
                  >
                    Remove
                  </Button>
                </div>
              ))}
              {editAddresses.length === 0 && (
                <p className="text-xs text-muted-foreground">No addresses added</p>
              )}
            </div>
            
            {/* Phone Numbers Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Phone Numbers</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditPhones([...editPhones, { value: '' }])}
                >
                  Add Phone
                </Button>
              </div>
              {editPhones.map((phone, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={phone.value || ''}
                    onChange={(e) => {
                      const updatedPhones = [...editPhones];
                      updatedPhones[index] = { ...phone, value: e.target.value };
                      setEditPhones(updatedPhones);
                    }}
                    placeholder="Enter phone number"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const updatedPhones = editPhones.filter((_, i) => i !== index);
                      setEditPhones(updatedPhones);
                    }}
                    className="px-3"
                  >
                    Remove
                  </Button>
                </div>
              ))}
              {editPhones.length === 0 && (
                <p className="text-xs text-muted-foreground">No phone numbers added</p>
              )}
            </div>
            
            {/* Certifications Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Certifications</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditCertifications([...editCertifications, { value: '' }])}
                >
                  Add Certification
                </Button>
              </div>
              {editCertifications.map((certification, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={certification.value || ''}
                    onChange={(e) => {
                      const updatedCertifications = [...editCertifications];
                      updatedCertifications[index] = { ...certification, value: e.target.value };
                      setEditCertifications(updatedCertifications);
                    }}
                    placeholder="Enter certification (e.g., ISO 9001, FDA Approved)"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const updatedCertifications = editCertifications.filter((_, i) => i !== index);
                      setEditCertifications(updatedCertifications);
                    }}
                    className="px-3"
                  >
                    Remove
                  </Button>
                </div>
              ))}
              {editCertifications.length === 0 && (
                <p className="text-xs text-muted-foreground">No certifications added</p>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={updateSupplier.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={updateSupplier.isPending}
            >
              {updateSupplier.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                'Update Supplier'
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
                  This action cannot be undone. This will permanently delete the supplier
                  <strong> "{deletionInfo?.supplierName || supplier?.company_name_value || supplier?.company_names?.value || (supplier as unknown as { company_name?: string })?.company_name || supplier?.id}"</strong>
                </p>
                {deletionInfo && (
                  <div className="text-sm space-y-1">
                    <p>Last updated: {new Date(deletionInfo.lastUpdated).toLocaleString()}</p>
                    {deletionInfo.productCount > 0 && (
                      <p className="text-orange-600">
                        Warning: This supplier has {deletionInfo.productCount} associated products
                      </p>
                    )}
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteSupplier.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteSupplier.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteSupplier.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Supplier'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SupplierDetail;


