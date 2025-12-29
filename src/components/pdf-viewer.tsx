'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { usePDFStore } from '@/store/use-pdf-store';
import { Toolbar } from '@/components/toolbar';
import { AnnotationLayer } from '@/components/annotation-layer';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  PanelLeft,
  Download,
  X,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Set up worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const PDFViewer = () => {
  const { 
    file, 
    numPages, 
    currentPage, 
    zoom, 
    rotation, 
    isSidebarOpen,
    activeTool,
    setNumPages, 
    setCurrentPage, 
    setZoom, 
    setRotation, 
    toggleSidebar,
    reset
  } = usePDFStore();

  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [pageDimensions, setPageDimensions] = useState<{ width: number; height: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [isSidebarOpen]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setCurrentPage(1);
  }

  function onPageLoadSuccess(page: any) {
    setPageDimensions({ width: page.width, height: page.height });
  }

  const handleDownload = () => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!file) return null;

  return (
    <div className="relative flex flex-col w-full h-screen bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
      {/* Header / Top Bar */}
      <header className="z-30 flex items-center justify-between px-4 h-14 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center gap-2">
          <button 
            onClick={reset}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500"
          >
            <X size={18} />
          </button>
          <div className="h-4 w-[1px] bg-zinc-300 dark:bg-zinc-700 mx-1" />
          <button
            onClick={toggleSidebar}
            className={cn(
              "p-2 rounded-lg transition-colors",
              isSidebarOpen ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
            )}
          >
            <PanelLeft size={18} />
          </button>
          <h2 className="text-sm font-semibold truncate max-w-[150px] md:max-w-[300px] text-zinc-700 dark:text-zinc-300 ml-2">
            {file.name}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 rounded-full transition-all shadow-md"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </header>

      {/* Editor Toolbar (Level 2 Header) */}
      <Toolbar />

      <main className="relative flex flex-1 overflow-hidden">
        {/* Mobile Sidebar Backdrop */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={toggleSidebar}
              className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.div
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="absolute md:relative z-40 h-full w-[260px] border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-y-auto shadow-2xl md:shadow-none"
            >
              <div className="p-4 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Thumbnails ({numPages})
                </h3>
                <Document 
                  file={file} 
                  loading={<div className="flex justify-center p-8"><div className="animate-spin h-6 w-6 border-b-2 border-blue-600 rounded-full" /></div>}
                  className="grid grid-cols-1 gap-4"
                >
                  {Array.from(new Array(numPages), (el, index) => (
                    <button
                      key={`thumb_${index + 1}`}
                      onClick={() => setCurrentPage(index + 1)}
                      className={cn(
                        "group relative flex flex-col items-center gap-2 p-2 rounded-xl transition-all",
                        currentPage === index + 1 
                          ? "bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500" 
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      )}
                    >
                      <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded shadow-sm overflow-hidden aspect-[1/1.4] flex items-center justify-center">
                        <Page 
                          pageNumber={index + 1} 
                          width={180} 
                          renderTextLayer={false} 
                          renderAnnotationLayer={false}
                        />
                      </div>
                      <span className={cn(
                        "text-[10px] font-bold",
                        currentPage === index + 1 ? "text-blue-600 dark:text-blue-400" : "text-zinc-400"
                      )}>
                        {index + 1}
                      </span>
                    </button>
                  ))}
                </Document>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <div 
          ref={containerRef}
          className={cn(
            "flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-8 flex flex-col items-center scroll-smooth bg-zinc-100 dark:bg-zinc-950",
            activeTool === 'hand' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
          )}
        >
          <div className="relative mt-4 mb-24"> 
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex flex-col items-center justify-center h-64 gap-4">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                  <p className="text-sm text-zinc-500 font-medium">Preparing your document...</p>
                </div>
              }
            >
              <div className="relative">
                <Page
                  pageNumber={currentPage}
                  scale={zoom}
                  rotate={rotation}
                  width={containerWidth ? Math.min(containerWidth - 96, 1200) : 0}
                  onLoadSuccess={onPageLoadSuccess}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  className="shadow-2xl shadow-black/10 dark:shadow-black/40 rounded-sm"
                />
                
                {/* Annotation Layer Overlay */}
                {pageDimensions && (
                  <AnnotationLayer 
                    pageNumber={currentPage}
                    width={pageDimensions.width * zoom} // Approximate width, Page component scales it
                    height={pageDimensions.height * zoom} // Approximate height
                    scale={zoom}
                  />
                )}
                {/* Note: react-pdf calculates the rendered width/height internally based on 'scale' and 'width' prop.
                    Getting the EXACT pixel dimensions of the rendered <canvas> to match the SVG overlay 
                    can be tricky. A robust way is to use the `onLoadSuccess` of Page which gives the original 
                    dimensions, and then we multiply by `zoom`. 
                    However, `width` prop on Page constraints it.
                    Let's rely on CSS absolute positioning covering the parent, but the parent is the Page component wrapper.
                    Wait, `Page` component in `react-pdf` renders a div.
                    I will wrap Page in a relative div and put AnnotationLayer inside it?
                    No, Page *is* the container.
                    I placed `AnnotationLayer` *below* Page in JSX, but inside a `relative` div wrapper?
                    Yes, `div className="relative"` wraps both.
                */}
              </div>
            </Document>
          </div>
        </div>

        {/* Floating Controls Island (Bottom) */}
        <motion.div 
          initial={{ y: 100, x: "-50%" }}
          animate={{ y: 0, x: "-50%" }}
          className="absolute bottom-6 left-1/2 z-40 flex items-center gap-1 p-2 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/50 rounded-2xl shadow-2xl"
        >
          <div className="flex items-center gap-1 mr-2 px-2 border-r border-zinc-200 dark:border-zinc-800">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl disabled:opacity-30 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center gap-1 px-2">
              <input 
                type="number"
                value={currentPage}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (val > 0 && val <= (numPages || 1)) setCurrentPage(val);
                }}
                className="w-8 bg-transparent text-center text-sm font-bold focus:outline-none"
              />
              <span className="text-xs font-medium text-zinc-400">/ {numPages || '--'}</span>
            </div>
            <button
              disabled={currentPage >= (numPages || 0)}
              onClick={() => setCurrentPage(Math.min(numPages || 0, currentPage + 1))}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl disabled:opacity-30 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="flex items-center">
            <button
              onClick={() => setZoom(Math.max(0.4, zoom - 0.1))}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
              title="Zoom Out"
            >
              <ZoomOut size={18} />
            </button>
            
            <span className="text-[10px] font-bold w-12 text-center tabular-nums text-zinc-500">
              {Math.round(zoom * 100)}%
            </span>

            <button
              onClick={() => setZoom(Math.min(3, zoom + 0.1))}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
              title="Zoom In"
            >
              <ZoomIn size={18} />
            </button>
          </div>

          <div className="w-[1px] h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

          <button
            onClick={() => setRotation((rotation + 90) % 360)}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
            title="Rotate"
          >
            <RotateCw size={18} />
          </button>
        </motion.div>
      </main>
    </div>
  );
};