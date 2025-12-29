'use client';

import React, { useRef, useState, useEffect } from 'react';
import { usePDFStore, Point, Annotation } from '@/store/use-pdf-store';

interface AnnotationLayerProps {
  pageNumber: number;
  width: number;
  height: number;
  scale: number;
}

export const AnnotationLayer = ({ pageNumber, width, height, scale }: AnnotationLayerProps) => {
  const { 
    activeTool, 
    toolColor, 
    strokeWidth, 
    addAnnotation, 
    updateAnnotation,
    removeAnnotation,
    annotations 
  } = usePDFStore();

  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter annotations for this page
  const pageAnnotations = annotations[pageNumber] || [];

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    
    // Handle both mouse and touch events
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    // If clicking an input or existing annotation with eraser, don't start drawing
    if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'path') {
      return;
    }

    if (activeTool === 'cursor' || activeTool === 'hand' || activeTool === 'eraser') return;

    if (activeTool === 'text') {
      e.preventDefault();
      const point = getCoordinates(e);
      const id = crypto.randomUUID();
      const newAnnotation: Annotation = {
        id,
        tool: 'text',
        color: toolColor,
        strokeWidth: 0,
        points: [point],
        text: '',
        fontSize: 16
      };
      addAnnotation(pageNumber, newAnnotation);
      setEditingTextId(id);
      return;
    }
    
    // Start Drawing
    if (activeTool === 'pen' || activeTool === 'highlight') {
      e.preventDefault(); 
      setIsDrawing(true);
      const point = getCoordinates(e);
      setCurrentPoints([point]);
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const point = getCoordinates(e);
    setCurrentPoints((prev) => [...prev, point]);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentPoints.length > 0) {
      const newAnnotation: Annotation = {
        id: crypto.randomUUID(),
        tool: activeTool,
        color: toolColor,
        strokeWidth: activeTool === 'highlight' ? 20 : strokeWidth, 
        points: currentPoints
      };
      addAnnotation(pageNumber, newAnnotation);
    }
    setCurrentPoints([]);
  };

  const handleEraserClick = (e: React.MouseEvent | React.TouchEvent, id: string) => {
    if (activeTool === 'eraser') {
      e.stopPropagation();
      e.preventDefault();
      removeAnnotation(pageNumber, id);
    }
  };

  const getPathString = (points: Point[]) => {
    if (points.length === 0) return '';
    const d = points.map((p, i) => 
      `${i === 0 ? 'M' : 'L'} ${p.x * scale} ${p.y * scale}`
    ).join(' ');
    return d;
  };

  // Determine cursor style
  let cursorStyle = 'default';
  if (activeTool === 'pen' || activeTool === 'highlight') cursorStyle = 'crosshair';
  if (activeTool === 'text') cursorStyle = 'text';
  if (activeTool === 'eraser') cursorStyle = 'crosshair'; // Or a custom eraser icon

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 z-10"
      style={{ width, height, cursor: cursorStyle }}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {pageAnnotations.map((ann) => {
          if (ann.tool === 'text') return null;

          return (
            <g key={ann.id} className="pointer-events-auto">
              {/* Invisible "Hit Area" Path for easier erasing (Thicker) */}
              <path
                d={getPathString(ann.points)}
                stroke="transparent"
                strokeWidth={Math.max(20, ann.strokeWidth * scale + 15)} // Ensure at least 20px hit area
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                onClick={(e) => handleEraserClick(e, ann.id)}
                className={activeTool === 'eraser' ? 'cursor-pointer hover:stroke-red-500/20' : ''}
              />
              
              {/* Visible Path */}
              <path
                d={getPathString(ann.points)}
                stroke={ann.color}
                strokeWidth={ann.strokeWidth * scale}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: ann.tool === 'highlight' ? 0.4 : 1 }}
                className="pointer-events-none" // Events handled by the hit path
              />
            </g>
          );
        })}

        {/* Current Drawing Preview */}
        {currentPoints.length > 0 && (
          <path
            d={getPathString(currentPoints)}
            stroke={toolColor}
            strokeWidth={(activeTool === 'highlight' ? 20 : strokeWidth) * scale}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: activeTool === 'highlight' ? 0.4 : 1 }}
          />
        )}
      </svg>

      {/* Text Annotations Layer */}
      {pageAnnotations.map((ann) => {
        if (ann.tool !== 'text') return null;
        const isEditing = editingTextId === ann.id;

        return (
          <div
            key={ann.id}
            className="absolute"
            style={{ 
              left: ann.points[0].x * scale, 
              top: ann.points[0].y * scale,
            }}
          >
            {isEditing ? (
              <input
                autoFocus
                type="text"
                value={ann.text}
                placeholder="Type here..."
                onChange={(e) => updateAnnotation(pageNumber, ann.id, { text: e.target.value })}
                onBlur={() => {
                  setEditingTextId(null);
                  if (!ann.text?.trim()) removeAnnotation(pageNumber, ann.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setEditingTextId(null);
                }}
                className="bg-white/90 dark:bg-zinc-800/90 border-2 border-blue-500 rounded px-2 py-1 outline-none min-w-[100px] shadow-lg"
                style={{ 
                  fontSize: (ann.fontSize || 16) * scale,
                  color: ann.color,
                  transform: 'translateY(-50%)'
                }}
                onClick={(e) => e.stopPropagation()} 
              />
            ) : (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  if (activeTool === 'eraser') {
                    removeAnnotation(pageNumber, ann.id);
                  } else if (activeTool === 'cursor' || activeTool === 'text') {
                    setEditingTextId(ann.id);
                  }
                }}
                className={`px-1 py-0.5 rounded select-none whitespace-pre border border-transparent ${activeTool === 'eraser' ? 'hover:bg-red-500/20 cursor-pointer' : 'hover:border-zinc-300 cursor-text'}`}
                style={{ 
                  fontSize: (ann.fontSize || 16) * scale,
                  color: ann.color,
                  transform: 'translateY(-50%)'
                }}
              >
                {ann.text || 'Type here...'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

