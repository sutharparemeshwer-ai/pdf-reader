'use client';

import React, { useCallback, useState } from 'react';
import { usePDFStore } from '@/store/use-pdf-store';
import { Upload, FileText, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export const Dropzone = () => {
  const setFile = usePDFStore((state) => state.setFile);
  const [isDragging, setIsDragging] = useState(false);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type === 'application/pdf') {
        setFile(file);
      }
    },
    [setFile]
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type === 'application/pdf') {
        setFile(file);
      }
    },
    [setFile]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl px-4"
    >
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={cn(
          "relative group flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-3xl transition-all duration-300 ease-out",
          isDragging
            ? "border-blue-500 bg-blue-50/50 scale-[1.02] shadow-xl dark:bg-blue-900/10"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm"
        )}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={onFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className="flex flex-col items-center gap-4 text-center">
          <div className={cn(
            "p-5 rounded-2xl transition-colors duration-300",
            isDragging ? "bg-blue-500 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-300"
          )}>
            <Upload size={32} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              Drag & Drop your PDF
            </h3>
            <p className="mt-1 text-zinc-500 dark:text-zinc-400">
              or click to browse from your files
            </p>
          </div>
        </div>

        {/* Floating Icons for decoration */}
        <div className="absolute top-8 left-8 -rotate-12 text-zinc-200 dark:text-zinc-800 opacity-50">
          <FileText size={48} />
        </div>
        <div className="absolute bottom-12 right-12 rotate-12 text-zinc-200 dark:text-zinc-800 opacity-50">
          <FileText size={64} />
        </div>
      </div>
      
      <p className="mt-6 text-center text-sm text-zinc-400 dark:text-zinc-500">
        Safe and Private: Your files never leave your browser.
      </p>
    </motion.div>
  );
};
