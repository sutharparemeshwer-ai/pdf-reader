'use client';

import { usePDFStore } from '@/store/use-pdf-store';
import { Dropzone } from '@/components/dropzone';
import { LibraryScanner } from '@/components/library-scanner';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Sparkles, Shield, Zap } from 'lucide-react';
import dynamic from 'next/dynamic';

const PDFViewer = dynamic(() => import('@/components/pdf-viewer').then(mod => mod.PDFViewer), {
  ssr: false,
  loading: () => <div className="flex h-screen items-center justify-center">Loading Reader...</div>
});

const LibraryGrid = dynamic(() => import('@/components/library-grid').then(mod => mod.LibraryGrid), {
  ssr: false,
  loading: () => <div className="h-40 w-full animate-pulse bg-zinc-100 dark:bg-zinc-900 rounded-xl" />
});

export default function Home() {
  const file = usePDFStore((state) => state.file);

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 selection:bg-blue-100 dark:selection:bg-blue-900">
      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-start min-h-screen py-20 px-4 overflow-x-hidden relative"
          >
            {/* Background Orbs */}
            <div className="fixed top-0 left-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-[128px] pointer-events-none" />
            <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-[128px] pointer-events-none" />

            {/* Hero Section */}
            <div className="z-10 text-center mb-10 max-w-2xl mt-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-bold tracking-wider uppercase mb-6"
              >
                <Sparkles size={14} />
                The Future of PDF Reading
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-500"
              >
                Lumina PDF
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed"
              >
                Experience your documents in a whole new light. Fast, secure, 
                and breathtakingly beautiful.
              </motion.p>
            </div>

            <Dropzone />

            <LibraryScanner />
            
            <LibraryGrid />

            {/* Features Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl w-full px-4"
            >
              <div className="flex flex-col items-center text-center p-6 rounded-3xl bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border border-zinc-200/50 dark:border-zinc-800/50">
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-2xl mb-4">
                  <Zap size={24} />
                </div>
                <h3 className="font-semibold mb-2">Instant Load</h3>
                <p className="text-sm text-zinc-500">Zero lag, even with massive architectural blueprints.</p>
              </div>
              
              <div className="flex flex-col items-center text-center p-6 rounded-3xl bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border border-zinc-200/50 dark:border-zinc-800/50">
                <div className="p-3 bg-green-500/10 text-green-500 rounded-2xl mb-4">
                  <Shield size={24} />
                </div>
                <h3 className="font-semibold mb-2">Privacy First</h3>
                <p className="text-sm text-zinc-500">Your documents are processed locally, never uploaded.</p>
              </div>

              <div className="flex flex-col items-center text-center p-6 rounded-3xl bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm border border-zinc-200/50 dark:border-zinc-800/50">
                <div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl mb-4">
                  <FileText size={24} />
                </div>
                <h3 className="font-semibold mb-2">Pristine Quality</h3>
                <p className="text-sm text-zinc-500">Crystal clear rendering with vector precision.</p>
              </div>
            </motion.div>

            {/* Footer */}
            <footer className="mt-24 text-zinc-400 dark:text-zinc-600 text-sm">
              &copy; 2025 Lumina PDF. All rights reserved.
            </footer>
          </motion.div>
        ) : (
          <motion.div
            key="reader"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            <PDFViewer />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}