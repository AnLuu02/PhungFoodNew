import { useCallback, useState } from 'react';

interface UseImageUploadSettings {
  minWidth?: number;
  minHeight?: number;
  minSizeKB?: number;
  onValidFile?: (file: File | null) => void;
}

const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: img.width, height: img.height });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể đọc file ảnh'));
    };

    img.src = objectUrl;
  });
};

export function useImageUpload(settings: UseImageUploadSettings = {}) {
  const { minWidth, minHeight, minSizeKB, onValidFile } = settings;

  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const reset = useCallback(() => {
    setFile(null);
    setError(null);
    onValidFile?.(null);
  }, [onValidFile]);

  const handleFileChange = useCallback(
    async (selectedFile: File | null) => {
      setError(null);

      if (!selectedFile) {
        reset();
        return;
      }

      if (minSizeKB && selectedFile.size < minSizeKB * 1024) {
        setError(`Dung lượng ảnh tối thiểu phải từ ${minSizeKB}KB trở lên.`);
        setFile(null);
        onValidFile?.(null);
        return;
      }

      if (minWidth || minHeight) {
        setIsValidating(true);
        try {
          const { width, height } = await getImageDimensions(selectedFile);

          if ((minWidth && width < minWidth) || (minHeight && height < minHeight)) {
            const reqSize = `${minWidth ?? 0}x${minHeight ?? 0}px`;
            setError(`Kích thước tối thiểu là ${reqSize} (Ảnh của bạn: ${width}x${height}px)`);
            setFile(null);
            onValidFile?.(null);
            return;
          }
        } catch {
          setError('File ảnh không hợp lệ hoặc bị hỏng.');
          setFile(null);
          onValidFile?.(null);
          return;
        } finally {
          setIsValidating(false);
        }
      }

      setFile(selectedFile);
      onValidFile?.(selectedFile);
    },
    [minWidth, minHeight, minSizeKB, onValidFile, reset]
  );

  return {
    file,
    error,
    isValidating,
    handleFileChange,
    reset
  };
}
