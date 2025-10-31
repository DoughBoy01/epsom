import { useState, useRef } from 'react';
import { X, Upload, AlertTriangle, CheckCircle, FileSpreadsheet, Download } from 'lucide-react';

interface CsvUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (data: any[]) => Promise<void>;
  templateUrl: string;
  entityName: string;
  requiredFields: string[];
}

const CsvUploadModal = ({
  isOpen,
  onClose,
  onUpload,
  templateUrl,
  entityName,
  requiredFields,
}: CsvUploadModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [previewData, setPreviewData] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const resetForm = () => {
    setFile(null);
    setError(null);
    setSuccess(false);
    setPreviewData(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) {
      return;
    }

    // Check file type
    if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
      setError('Please upload a CSV file');
      return;
    }

    setFile(selectedFile);
    setError(null);
    setSuccess(false);

    // Parse CSV for preview
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const csv = event.target?.result as string;
        const lines = csv.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        // Validate required fields
        const missingFields = requiredFields.filter(field => !headers.includes(field));
        if (missingFields.length > 0) {
          setError(`Missing required fields: ${missingFields.join(', ')}`);
          setPreviewData(null);
          return;
        }

        // Parse a few rows for preview
        const previewRows = lines.slice(1, Math.min(6, lines.length))
          .filter(line => line.trim().length > 0)
          .map(line => {
            const values = line.split(',').map(v => v.trim());
            const row: any = {};
            headers.forEach((header, index) => {
              row[header] = values[index] || '';
            });
            return row;
          });
        
        setPreviewData(previewRows);
      } catch (err) {
        setError('Error parsing CSV file. Please check the format.');
        setPreviewData(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    try {
      setIsUploading(true);
      setError(null);

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const csv = event.target?.result as string;
          const lines = csv.split('\n');
          const headers = lines[0].split(',').map(h => h.trim());
          
          // Parse all data rows
          const data = lines.slice(1)
            .filter(line => line.trim().length > 0)
            .map(line => {
              const values = line.split(',').map(v => v.trim());
              const row: any = {};
              headers.forEach((header, index) => {
                row[header] = values[index] || '';
              });
              return row;
            });
          
          // Pass data to parent component
          await onUpload(data);
          
          setSuccess(true);
          setIsUploading(false);
          
          // Close modal after 2 seconds
          setTimeout(() => {
            resetForm();
            onClose();
          }, 2000);
        } catch (err) {
          console.error('Error processing CSV:', err);
          setError('Error processing CSV data. Please check the format.');
          setIsUploading(false);
        }
      };
      reader.readAsText(file);
    } catch (err) {
      console.error('Upload error:', err);
      setError('An error occurred during upload');
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
          <div className="flex justify-between items-center bg-gray-50 px-6 py-3 border-b">
            <h3 className="text-lg font-medium text-gray-900">Upload {entityName} CSV</h3>
            <button
              onClick={onClose}
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none"
            >
              <X size={20} />
            </button>
          </div>

          <div className="bg-white px-6 py-4">
            {!success ? (
              <div className="space-y-4">
                <div className="flex items-start mb-4">
                  <div className="flex-shrink-0">
                    <FileSpreadsheet className="h-6 w-6 text-gray-500" />
                  </div>
                  <div className="ml-3 text-sm">
                    <p className="text-gray-700">
                      Upload a CSV file to bulk import {entityName.toLowerCase()}. Please ensure your CSV file has the required fields.
                    </p>
                    <p className="mt-1">
                      <a
                        href={templateUrl}
                        download={`${entityName.toLowerCase()}_template.csv`}
                        className="inline-flex items-center text-sm text-burgundy hover:text-burgundy-dark"
                      >
                        <Download size={16} className="mr-1" />
                        Download CSV template
                      </a>
                    </p>
                  </div>
                </div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept=".csv"
                    className="hidden"
                    id="csv-upload"
                  />
                  <label
                    htmlFor="csv-upload"
                    className="flex flex-col items-center justify-center cursor-pointer"
                  >
                    <Upload className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-600">
                      <span className="text-burgundy font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="mt-1 text-xs text-gray-500">CSV files only</p>
                  </label>
                </div>

                {file && (
                  <div className="bg-gray-50 rounded-lg p-3 flex items-center">
                    <FileSpreadsheet className="h-5 w-5 text-gray-500 mr-2" />
                    <div className="ml-2 flex-1 text-sm">
                      <p className="font-medium text-gray-700">{file.name}</p>
                      <p className="text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-red-500">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                {previewData && previewData.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Preview (first {previewData.length} rows):</h4>
                    <div className="overflow-x-auto max-h-64 overflow-y-auto border rounded">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            {Object.keys(previewData[0]).map((header) => (
                              <th
                                key={header}
                                className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                {header}
                                {requiredFields.includes(header) && (
                                  <span className="text-burgundy ml-1">*</span>
                                )}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {previewData.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                              {Object.keys(previewData[0]).map((header, colIndex) => (
                                <td
                                  key={`${rowIndex}-${colIndex}`}
                                  className="px-3 py-2 whitespace-nowrap text-xs text-gray-500"
                                >
                                  {row[header]}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="required-fields mt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Required Fields:</h4>
                  <ul className="list-disc list-inside text-xs text-gray-600">
                    {requiredFields.map((field) => (
                      <li key={field}>{field}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">Upload Successful</h3>
                <p className="text-sm text-gray-500 mt-2">
                  The {entityName.toLowerCase()} data has been successfully imported.
                </p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-6 py-3 flex justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burgundy"
              disabled={isUploading}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burgundy"
              disabled={isUploading}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              className="px-4 py-2 text-sm font-medium text-white bg-burgundy rounded-md hover:bg-burgundy-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-burgundy flex items-center"
              disabled={!file || isUploading || success || !!error}
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={16} className="mr-2" />
                  Upload {entityName}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CsvUploadModal;