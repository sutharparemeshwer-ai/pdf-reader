import { create } from 'zustand';

export type Tool = 'cursor' | 'hand' | 'highlight' | 'pen' | 'text' | 'eraser';

export interface Point {
  x: number;
  y: number;
}

export interface Annotation {
  id: string;
  tool: Tool;
  color: string;
  strokeWidth: number;
  points: Point[];
  text?: string; // For text tool
  fontSize?: number;
}

interface PDFState {
  file: File | null;
  libraryFiles: File[];
  numPages: number | null;
  currentPage: number;
  zoom: number;
  rotation: number;
  isSidebarOpen: boolean;
  activeTool: Tool;
  toolColor: string;
  strokeWidth: number;
  annotations: Record<number, Annotation[]>;
  redoStack: Record<number, Annotation[]>; // For redo functionality
  
  setFile: (file: File | null) => void;
  setLibraryFiles: (files: File[]) => void;
  setNumPages: (num: number | null) => void;
  setCurrentPage: (page: number) => void;
  setZoom: (zoom: number) => void;
  setRotation: (rotation: number) => void;
  toggleSidebar: () => void;
  setActiveTool: (tool: Tool) => void;
  setToolColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  addAnnotation: (pageNumber: number, annotation: Annotation) => void;
  updateAnnotation: (pageNumber: number, id: string, updates: Partial<Annotation>) => void;
  removeAnnotation: (pageNumber: number, id: string) => void;
  undoAnnotation: (pageNumber: number) => void;
  redoAnnotation: (pageNumber: number) => void;
  reset: () => void;
}

export const usePDFStore = create<PDFState>((set) => ({
  file: null,
  libraryFiles: [],
  numPages: null,
  currentPage: 1,
  zoom: 1.0,
  rotation: 0,
  isSidebarOpen: false,
  activeTool: 'cursor',
  toolColor: '#FFD700',
  strokeWidth: 4,
  annotations: {},
  redoStack: {},

  setFile: (file) => set({ file, currentPage: 1, numPages: null, annotations: {}, redoStack: {} }),
  setLibraryFiles: (files) => set({ libraryFiles: files }),
  setNumPages: (num) => set({ numPages: num }),
  setCurrentPage: (page) => set({ currentPage: page }),
  setZoom: (zoom) => set({ zoom }),
  setRotation: (rotation) => set({ rotation }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setActiveTool: (tool) => set({ activeTool: tool }),
  setToolColor: (color) => set({ toolColor: color }),
  setStrokeWidth: (width) => set({ strokeWidth: width }),
  
  addAnnotation: (pageNumber, annotation) => set((state) => ({
    annotations: {
      ...state.annotations,
      [pageNumber]: [...(state.annotations[pageNumber] || []), annotation]
    },
    redoStack: {
      ...state.redoStack,
      [pageNumber]: [] // Clear redo stack on new action
    }
  })),

  updateAnnotation: (pageNumber, id, updates) => set((state) => {
    const pageAnns = state.annotations[pageNumber] || [];
    return {
      annotations: {
        ...state.annotations,
        [pageNumber]: pageAnns.map(ann => ann.id === id ? { ...ann, ...updates } : ann)
      }
    };
  }),

  removeAnnotation: (pageNumber, id) => set((state) => {
    const pageAnns = state.annotations[pageNumber] || [];
    const annToRemove = pageAnns.find(a => a.id === id);
    if (!annToRemove) return state;
    
    // We treat removal as a new action, but for simplicity of "Undo" in this context,
    // we might want to push the *removal* to a history stack. 
    // For now, let's just delete it. Implementing full history for deletion is complex.
    // A better approach for Eraser: just filter it out.
    return {
      annotations: {
        ...state.annotations,
        [pageNumber]: pageAnns.filter(a => a.id !== id)
      }
    };
  }),

  undoAnnotation: (pageNumber) => set((state) => {
    const pageAnnotations = state.annotations[pageNumber] || [];
    if (pageAnnotations.length === 0) return state;
    
    const lastAnnotation = pageAnnotations[pageAnnotations.length - 1];
    const newAnnotations = pageAnnotations.slice(0, -1);
    
    return {
      annotations: {
        ...state.annotations,
        [pageNumber]: newAnnotations
      },
      redoStack: {
        ...state.redoStack,
        [pageNumber]: [...(state.redoStack[pageNumber] || []), lastAnnotation]
      }
    };
  }),

  redoAnnotation: (pageNumber) => set((state) => {
    const pageRedoStack = state.redoStack[pageNumber] || [];
    if (pageRedoStack.length === 0) return state;

    const annotationToRestore = pageRedoStack[pageRedoStack.length - 1];
    const newRedoStack = pageRedoStack.slice(0, -1);

    return {
      annotations: {
        ...state.annotations,
        [pageNumber]: [...(state.annotations[pageNumber] || []), annotationToRestore]
      },
      redoStack: {
        ...state.redoStack,
        [pageNumber]: newRedoStack
      }
    };
  }),

  reset: () => set({ 
    file: null, 
    numPages: null, 
    currentPage: 1, 
    zoom: 1.0, 
    rotation: 0, 
    isSidebarOpen: false,
    activeTool: 'cursor',
    toolColor: '#FFD700',
    strokeWidth: 4,
    annotations: {},
    redoStack: {}
  }),
}));
