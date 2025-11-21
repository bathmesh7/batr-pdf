import { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { Archive, Download, Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileUpload } from "./FileUpload";
import { toast } from "sonner";

export const ZipCreator = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [zipName, setZipName] = useState("my-archive");
  const [isCreating, setIsCreating] = useState(false);

  const handleFileSelect = (newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (fileToRemove: File) => {
    setFiles(prev => prev.filter(file => file !== fileToRemove));
  };

  const createZip = async () => {
    if (files.length === 0) {
      toast.error("Please add at least one file to create a ZIP archive");
      return;
    }

    setIsCreating(true);
    
    try {
      const zip = new JSZip();
      
      // Add each file to the ZIP
      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        zip.file(file.name, arrayBuffer);
      }
      
      // Generate the ZIP file
      const content = await zip.generateAsync({ 
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: {
          level: 6
        }
      });
      
      // Download the ZIP file
      const fileName = `${zipName}.zip`;
      saveAs(content, fileName);
      
      toast.success(`ZIP archive "${fileName}" created and downloaded successfully!`);
      
    } catch (error) {
      console.error("ZIP creation error:", error);
      toast.error("Failed to create ZIP archive. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const clearAll = () => {
    setFiles([]);
    toast.info("All files removed");
  };

  const formatFileSize = (bytes: number) => {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  const getTotalSize = () => {
    return files.reduce((total, file) => total + file.size, 0);
  };

  return (
    <div className="tool-card max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold gradient-text mb-2">ZIP Archive Creator</h2>
        <p className="text-muted-foreground">
          Create compressed ZIP archives from multiple files
        </p>
      </div>

      <div className="space-y-6">
        {/* File Upload Area */}
        <FileUpload
          accept={{}}
          maxFiles={10}
          onFilesSelected={handleFileSelect}
          title="Add Files to Archive"
          description="Upload multiple files to include in your ZIP archive"
        />

        {/* Archive Name Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Archive Name</label>
          <div className="flex space-x-2">
            <Input
              value={zipName}
              onChange={(e) => setZipName(e.target.value)}
              placeholder="Enter archive name"
              className="flex-1"
            />
            <span className="flex items-center text-muted-foreground">.zip</span>
          </div>
        </div>

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Files in Archive ({files.length})</h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  Total: {formatFileSize(getTotalSize())}
                </span>
                <Button onClick={clearAll} variant="outline" size="sm">
                  Clear All
                </Button>
              </div>
            </div>

            <div className="grid gap-2 max-h-64 overflow-y-auto">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center">
                      <Archive className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)} • {file.type || 'Unknown type'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(file)}
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Create ZIP Button */}
        <div className="flex items-center justify-center space-x-4 pt-4">
          <Button 
            onClick={createZip} 
            disabled={isCreating || files.length === 0}
            className="btn-gradient"
            size="lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating ZIP...
              </>
            ) : (
              <>
                <Archive className="w-5 h-5 mr-2" />
                Create ZIP Archive
              </>
            )}
          </Button>
        </div>

        {files.length === 0 && (
          <div className="text-center p-8 text-muted-foreground">
            <Archive className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No files added yet. Upload files to create a ZIP archive.</p>
          </div>
        )}
      </div>
    </div>
  );
};