import { useState } from "react";
import JSZip from "jszip";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, Archive, Loader2, File, Folder, Download, FileImage, FileText, FileCode, FileVideo, Music, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExtractedFile {
  name: string;
  size: number;
  blob: Blob;
  isFolder: boolean;
}

export default function ZipExtractor() {
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [extractedFiles, setExtractedFiles] = useState<ExtractedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".zip")) {
      toast({
        title: "Invalid File",
        description: "Please upload a ZIP file",
        variant: "destructive",
      });
      return;
    }

    setZipFile(file);
    setExtractedFiles([]);
    setSearchQuery("");

    toast({
      title: "ZIP File Loaded",
      description: file.name,
    });

    e.target.value = "";
  };

  const extractZip = async () => {
    if (!zipFile) return;

    setIsProcessing(true);

    try {
      const zip = new JSZip();
      const zipData = await zip.loadAsync(zipFile);

      const files: ExtractedFile[] = [];

      for (const [filename, zipEntry] of Object.entries(zipData.files)) {
        if (!zipEntry.dir) {
          const blob = await zipEntry.async("blob");
          files.push({
            name: filename,
            size: blob.size,
            blob,
            isFolder: false,
          });
        } else {
          files.push({
            name: filename,
            size: 0,
            blob: new Blob(),
            isFolder: true,
          });
        }
      }

      setExtractedFiles(files);

      toast({
        title: "Extraction Complete",
        description: `Extracted ${
          files.filter((f) => !f.isFolder).length
        } files`,
      });
    } catch (error) {
      console.error("Error extracting ZIP:", error);
      toast({
        title: "Extraction Failed",
        description: "Failed to extract ZIP file",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadFile = (file: ExtractedFile) => {
    const url = URL.createObjectURL(file.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name.split("/").pop() || file.name;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Downloaded",
      description: file.name,
    });
  };

  const downloadAll = async () => {
    // Create a new ZIP file with folder structure preserved
    const newZip = new JSZip();
    const folderName = zipFile?.name.replace(".zip", "") || "extracted_files";

    // Add all files to the new zip in a folder
    extractedFiles.forEach((file) => {
      if (!file.isFolder) {
        newZip.file(`${folderName}/${file.name}`, file.blob);
      }
    });

    // Generate and download the new ZIP
    const blob = await newZip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${folderName}_extracted.zip`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Downloaded All Files",
      description: `${totalFiles} files packaged in: ${folderName}_extracted.zip`,
    });
  };

  const downloadAllSeparately = () => {
    const filesToDownload = extractedFiles.filter((f) => !f.isFolder);
    
    if (filesToDownload.length === 0) {
      toast({
        title: "No Files",
        description: "No files to download",
        variant: "destructive",
      });
      return;
    }

    // Download each file with a small delay to prevent browser blocking
    filesToDownload.forEach((file, index) => {
      setTimeout(() => {
        const url = URL.createObjectURL(file.blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name.split("/").pop() || file.name;
        link.click();
        URL.revokeObjectURL(url);
      }, index * 200); // 200ms delay between downloads
    });

    toast({
      title: "Downloading Files",
      description: `Downloading ${filesToDownload.length} files individually...`,
    });
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    
    // Image files
    if (["jpg", "jpeg", "png", "gif", "bmp", "svg", "webp", "ico"].includes(ext)) {
      return <FileImage className="w-5 h-5 text-green-500 flex-shrink-0" />;
    }
    
    // Text/Document files
    if (["txt", "doc", "docx", "pdf", "rtf", "odt"].includes(ext)) {
      return <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />;
    }
    
    // Code files
    if (["js", "jsx", "ts", "tsx", "html", "css", "scss", "json", "xml", "py", "java", "cpp", "c", "php"].includes(ext)) {
      return <FileCode className="w-5 h-5 text-purple-500 flex-shrink-0" />;
    }
    
    // Video files
    if (["mp4", "avi", "mov", "wmv", "flv", "mkv", "webm"].includes(ext)) {
      return <FileVideo className="w-5 h-5 text-pink-500 flex-shrink-0" />;
    }
    
    // Audio files
    if (["mp3", "wav", "ogg", "flac", "aac", "wma", "m4a"].includes(ext)) {
      return <Music className="w-5 h-5 text-orange-500 flex-shrink-0" />;
    }
    
    // Archive files
    if (["zip", "rar", "7z", "tar", "gz", "bz2"].includes(ext)) {
      return <Archive className="w-5 h-5 text-yellow-600 flex-shrink-0" />;
    }
    
    // Default file icon
    return <File className="w-5 h-5 text-gray-500 flex-shrink-0" />;
  };

  const totalFiles = extractedFiles.filter((f) => !f.isFolder).length;
  const totalSize = extractedFiles.reduce((sum, f) => sum + f.size, 0);

  // Filter files based on search query
  const filteredFiles = extractedFiles.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayedFiles = searchQuery ? filteredFiles : extractedFiles;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold gradient-text">ZIP Extractor</h2>
          <p className="text-muted-foreground">Extract files from ZIP archives</p>
        </div>

      <Card className="p-8 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <label
          htmlFor="zip-upload"
          className="flex flex-col items-center justify-center cursor-pointer space-y-4"
        >
          <Upload className="w-16 h-16 text-primary" />
          <div className="text-center">
            <p className="text-lg font-semibold">Upload ZIP File</p>
            <p className="text-sm text-muted-foreground">
              Click to browse or drag and drop
            </p>
          </div>
          <input
            id="zip-upload"
            type="file"
            accept=".zip"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </Card>

      {zipFile && extractedFiles.length === 0 && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <Archive className="w-6 h-6 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">{zipFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(zipFile.size)}
                </p>
              </div>
            </div>

            <Button
              onClick={extractZip}
              disabled={isProcessing}
              className="w-full"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Extracting Files...
                </>
              ) : (
                <>
                  <Archive className="w-4 h-4 mr-2" />
                  Extract ZIP File
                </>
              )}
            </Button>
          </div>
        </Card>
      )}

      {extractedFiles.length > 0 && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">
                Extracted Files ({totalFiles})
              </h3>
              <div className="flex gap-2">
                <Button onClick={downloadAllSeparately} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download Each File
                </Button>
                <Button onClick={downloadAll} size="sm">
                  <Archive className="w-4 h-4 mr-2" />
                  Download as ZIP
                </Button>
              </div>
            </div>

            {/* Search Input */}
            {extractedFiles.length > 5 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}

            <div className="max-h-96 overflow-y-auto space-y-2">
              {displayedFiles.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <File className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p>No files found matching "{searchQuery}"</p>
                </div>
              ) : (
                displayedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    {file.isFolder ? (
                      <Folder className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                    ) : (
                      getFileIcon(file.name)
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate" title={file.name}>{file.name}</p>
                      {!file.isFolder && (
                        <p className="text-sm text-muted-foreground">
                          {formatBytes(file.size)}
                        </p>
                      )}
                    </div>

                    {!file.isFolder && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadFile(file)}
                        title={`Download ${file.name}`}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Files
                  </p>
                  <p className="text-2xl font-bold">{totalFiles}</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Size
                  </p>
                  <p className="text-2xl font-bold">{formatBytes(totalSize)}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => {
                  setZipFile(null);
                  setExtractedFiles([]);
                }}
                variant="outline"
                className="flex-1"
              >
                Extract Another ZIP
              </Button>
            </div>
          </div>
        </Card>
      )}

      {!zipFile && (
        <div className="text-center py-12 text-muted-foreground">
          <Archive className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No ZIP file loaded. Upload a ZIP file to extract.</p>
        </div>
      )}
      </div>
    </div>
  );
}
