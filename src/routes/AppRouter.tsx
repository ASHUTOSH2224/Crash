import { Routes, Route, Navigate } from 'react-router-dom';
import { ProductsPage, ProductDetailPage } from '@/features/products';
import { SuppliersPage, SupplierDetailPage } from '@/features/suppliers';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { FilesPage } from '@/features/files';
import UploadPage from '@/features/upload/pages/UploadPage';

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/suppliers" element={<SuppliersPage />} />
      <Route path="/suppliers/:id" element={<SupplierDetailPage />} />
      <Route path="/upload" element={<UploadPage />} />
      <Route path="/files" element={<FilesPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};