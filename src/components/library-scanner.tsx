'use client';

import React, { useState } from 'react';
import { usePDFStore } from '@/store/use-pdf-store';
import { FolderSearch, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export const LibraryScanner = () => {
  const setLibraryFiles = usePDFStore((state) => state.setLibraryFiles);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recursive function to scan directories
  const scanDirectory = async (dirHandle: any): Promise<File[]> => {
    const files: File[] = [];
    
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        if (entry.name.toLowerCase().endsWith('.pdf')) {
          const file = await entry.getFile();
          files.push(file);
        }
      } else if (entry.kind === 'directory') {
        // Recursively scan subdirectories
        const subFiles = await scanDirectory(entry);
        files.push(...subFiles);
      }
    }
    return files;
  };

  const handleScan = async () => {
    try {
      setIsScanning(true);
      setError(null);

      // Verify API support
      if (!('showDirectoryPicker' in window)) {
        throw new Error('Your browser does not support scanning directories. Please use Chrome, Edge, or Opera.');
      }

      // @ts-ignore - showDirectoryPicker is not yet fully typed in all envs
      const dirHandle = await window.showDirectoryPicker();
      const pdfs = await scanDirectory(dirHandle);

      if (pdfs.length === 0) {
        setError('No PDF files found in the selected folder.');
      } else {
        setLibraryFiles(pdfs);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Scanning error:', err);
        setError(err.message || 'Failed to scan directory.');
      }
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 mt-8">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleScan}
        disabled={isScanning}
        className={cn(
          "flex items-center gap-3 px-8 py-4 rounded-2xl font-semibold transition-all shadow-lg",
          isScanning 
            ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-wait" 
            : "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-blue-500/10"
        )}
      >
        {isScanning ? (
          <Loader2 className="animate-spin" size={24} />
        ) : (
          <FolderSearch size={24} className="text-blue-500" />
        )}
        <span className="text-lg">
          {isScanning ? 'Scanning Library...' : 'Scan Device for PDFs'}
        </span>
      </motion.button>
      
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-900/10 px-4 py-2 rounded-lg text-sm"
        >
          <AlertCircle size={16} />
          {error}
        </motion.div>
      )}
      
      <p className="text-xs text-zinc-400 max-w-sm text-center">
        Select a folder (like "Documents") to automatically find and organize all your PDF files.
      </p>
    </div>
  );
};
