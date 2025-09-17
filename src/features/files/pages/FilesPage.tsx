import React from 'react';
import FilesList from '@/features/files/components/FilesList';

const FilesPage: React.FC = () => {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <FilesList />
    </div>
  );
};

export default FilesPage;

