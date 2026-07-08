import { useState, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { uploadToIPFS } from '@/lib/ipfs';

export default function FileUpload({ onUploadSuccess }) {
  const { isAuthenticated } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setError('');
  };

  const handleUpload = useCallback(async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const result = await uploadToIPFS(selectedFile, {
        onProgress: ({ loaded, total }) => {
          setUploadProgress(Math.round((loaded / total) * 100));
        }
      });

      onUploadSuccess(result);
      
    } catch (error) {
      console.error('Upload failed:', error);
      setError(error.message || 'File upload failed');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  }, [selectedFile, onUploadSuccess]);

  return (
    <div className="space-y-4 p-6 border rounded-lg bg-white shadow-sm">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          Upload Contract Document
        </label>
        
        <input
          type="file"
          onChange={handleFileChange}
          disabled={!isAuthenticated || loading}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
      </div>

      {error && (
        <p className="text-red-500 text-sm animate-pulse">{error}</p>
      )}

      {uploadProgress > 0 && (
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block text-blue-700">
                Uploading... {uploadProgress}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-50">
            <div
              style={{ width: `${uploadProgress}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-300"
            />
          </div>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!isAuthenticated || !selectedFile || loading}
        className={`
          w-full px-4 py-2 text-sm font-medium text-white rounded-md
          transition-colors duration-200
          ${loading || !isAuthenticated || !selectedFile
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700'}
        `}
      >
        {loading ? (
          <>
            <span className="animate-spin mr-2">🌀</span>
            Uploading...
          </>
        ) : (
          'Upload to IPFS'
        )}
      </button>
    </div>
  );
}