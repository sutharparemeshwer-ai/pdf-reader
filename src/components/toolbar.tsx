'use client';

import React from 'react';
import { usePDFStore, Tool } from '@/store/use-pdf-store';
import { 
  MousePointer2, 
  Hand, 
  Highlighter, 
  PenTool, 
  Type, 
  Eraser, 
  Undo, 
  Redo,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export const Toolbar = () => {
  const { 
    activeTool, 
    setActiveTool, 
    toolColor, 
    setToolColor,
    undoAnnotation,
    redoAnnotation,
    currentPage,
    annotations,
    redoStack
  } = usePDFStore();

  const tools: { id: Tool; icon: React.ReactNode; label: string }[] = [
    { id: 'cursor', icon: <MousePointer2 size={18} />, label: 'Select' },
    { id: 'hand', icon: <Hand size={18} />, label: 'Pan' },
    { id: 'highlight', icon: <Highlighter size={18} />, label: 'Highlight' },
    { id: 'pen', icon: <PenTool size={18} />, label: 'Draw' },
    { id: 'text', icon: <Type size={18} />, label: 'Text' },
  ];

  const colors = [
    '#FFD700', // Yellow
    '#4ADE80', // Green
    '#F472B6', // Pink
    '#60A5FA', // Blue
    '#000000', // Black
    '#EF4444', // Red
  ];
  
  const canUndo = (annotations[currentPage] || []).length > 0;
  const canRedo = (redoStack[currentPage] || []).length > 0;

  return (
    <motion.div 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="z-20 w-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-4 py-2 flex items-center justify-between gap-4 overflow-x-auto scrollbar-hide"
    >
      {/* Left: Main Tools */}
      <div className="flex items-center gap-1">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => setActiveTool(tool.id)}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-lg min-w-[3rem] transition-all",
              activeTool === tool.id
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-sm"
                : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300"
            )}
            title={tool.label}
          >
            {tool.icon}
          </button>
        ))}
        
        <div className="w-[1px] h-8 bg-zinc-200 dark:bg-zinc-700 mx-2" />
        
        <button
           onClick={() => setActiveTool('eraser')}
           className={cn(
            "flex flex-col items-center justify-center p-2 rounded-lg min-w-[3rem] transition-all",
            activeTool === 'eraser'
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-sm"
              : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300"
          )}
          title="Eraser"
        >
          <Eraser size={18} />
        </button>
      </div>

      {/* Center: Properties (Color/Width) - Only show for drawing tools */}
      {(activeTool === 'highlight' || activeTool === 'pen' || activeTool === 'text') && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-3 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl"
        >
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => setToolColor(color)}
              className={cn(
                "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                toolColor === color ? "border-zinc-400 dark:border-zinc-500 scale-110" : "border-transparent"
              )}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </motion.div>
      )}

      {/* Right: History Actions */}
      <div className="flex items-center gap-1 ml-auto">
        <button 
          onClick={() => undoAnnotation(currentPage)}
          disabled={!canUndo}
          className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <Undo size={18} />
        </button>
        <button 
          onClick={() => redoAnnotation(currentPage)}
          disabled={!canRedo}
          className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <Redo size={18} />
        </button>
      </div>
    </motion.div>
  );
};
