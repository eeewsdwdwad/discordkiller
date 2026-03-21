import { useState, useCallback, useRef, useEffect } from 'react';

interface UseDragAndDropOptions {
  onFilesSelected: (files: File[]) => void;
  maxFileSize?: number;
  allowedTypes?: string[];
  maxFiles?: number;
}

interface DragAndDropState {
  isDragging: boolean;
  error: string | null;
}

export function useDragAndDrop({
  onFilesSelected,
  maxFileSize = 25 * 1024 * 1024, // 25MB default
  allowedTypes,
  maxFiles = 10,
}: UseDragAndDropOptions) {
  const [state, setState] = useState<DragAndDropState>({
    isDragging: false,
    error: null,
  });
  const dragCounterRef = useRef(0);

  const validateFile = useCallback((file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `File "${file.name}" is too large. Maximum size is ${maxFileSize / (1024 * 1024)}MB`;
    }

    // Check for executable files
    const executableExtensions = ['.exe', '.bat', '.cmd', '.sh', '.app', '.dmg', '.deb', '.rpm'];
    const fileName = file.name.toLowerCase();
    if (executableExtensions.some(ext => fileName.endsWith(ext))) {
      return `File "${file.name}" is not allowed. Executable files are blocked for security.`;
    }

    // Check MIME type if specified
    if (allowedTypes && allowedTypes.length > 0) {
      if (!allowedTypes.includes(file.type)) {
        return `File "${file.name}" has an unsupported type.`;
      }
    }

    return null;
  }, [maxFileSize, allowedTypes]);

  const handleFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);

    if (fileArray.length > maxFiles) {
      setState(prev => ({
        ...prev,
        error: `You can only upload up to ${maxFiles} files at once.`,
      }));
      return;
    }

    const validFiles: File[] = [];
    let firstError: string | null = null;

    for (const file of fileArray) {
      const error = validateFile(file);
      if (error && !firstError) {
        firstError = error;
      } else if (!error) {
        validFiles.push(file);
      }
    }

    if (firstError) {
      setState(prev => ({ ...prev, error: firstError }));
    } else {
      setState(prev => ({ ...prev, error: null }));
    }

    if (validFiles.length > 0) {
      onFilesSelected(validFiles);
    }
  }, [validateFile, onFilesSelected, maxFiles]);

  const handleDragEnter = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounterRef.current++;
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      setState(prev => ({ ...prev, isDragging: true }));
    }
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setState(prev => ({ ...prev, isDragging: false }));
    }
  }, []);

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounterRef.current = 0;
    setState(prev => ({ ...prev, isDragging: false }));

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    isDragging: state.isDragging,
    error: state.error,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFiles,
    clearError,
  };
}
