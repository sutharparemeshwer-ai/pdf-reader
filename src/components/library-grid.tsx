'use client';

import React from 'react';
import { usePDFStore } from '@/store/use-pdf-store';
import { Document, Page, pdfjs } from 'react-pdf';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Calendar, HardDrive } from 'lucide-react';
import { cn } from '@/lib/utils';

// Set up worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const LibraryGrid = () => {
  const { libraryFiles, setFile } = usePDFStore();

  if (libraryFiles.length === 0) return null;

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-6xl mt-16 px-6 pb-20"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="h-8 w-1 bg-blue-500 rounded-full" />
        <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200">
          Your Library <span className="text-zinc-400 font-normal text-lg ml-2">({libraryFiles.length} items)</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {libraryFiles.map((file, index) => (
          <motion.div
            key={`${file.name}-${index}`}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => setFile(file)}
            className="group cursor-pointer flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all duration-300"
          >
            {/* Thumbnail Preview Area */}
            <div className="relative w-full aspect-[1/1.2] bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 bg-grid-zinc-200/50 dark:bg-grid-zinc-800/20 [mask-image:linear-gradient(0deg,white,transparent)]" />
              
              <div className="relative z-10 w-[70%] shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-2">
                <Document file={file} loading={<div className="animate-pulse w-full h-full bg-zinc-200 dark:bg-zinc-800 rounded-lg" />}>
                  <Page 
                    pageNumber={1} 
                    width={250} 
                    renderTextLayer={false} 
                    renderAnnotationLayer={false}
                    className="rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700"
                  />
                </Document>
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-blue-900/0 group-hover:bg-blue-900/10 transition-colors duration-300" />
            </div>

            {/* Info Footer */}
            <div className="p-4 flex flex-col gap-2 relative z-20 bg-white dark:bg-zinc-900">
              <h3 className="font-semibold text-zinc-800 dark:text-zinc-200 truncate" title={file.name}>
                {file.name.replace('.pdf', '')}
              </h3>
              
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <HardDrive size={12} />
                  <span>{formatSize(file.size)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar size={12} />
                  <span>{new Date(file.lastModified).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};
