import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { saveAs } from "file-saver";
import { Minimize2, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileUpload } from "./FileUpload";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const PDFCompressor = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);

  const handleFileSelect = (files: File[]) => {
    if (files[0]) {
      setFile(files[0]);
      setOriginalSize(files[0].size);
      setCompressedSize(0);
      setCompressionProgress(0);
    }
  };

  const compressPDF = async () => {
    if (!file) return;

    setIsCompressing(true);
    setCompressionProgress(10);

    try {
      const arrayBuffer = await file.arrayBuffer();
      setCompressionProgress(30);

      const pdfDoc = await PDFDocument.load(arrayBuffer);
      setCompressionProgress(50);

      // Basic compression techniques
      // Serialize with compression settings
      setCompressionProgress(70);

      // Serialize with compression
      const pdfBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });

      setCompressionProgress(90);

      // Convert to a true ArrayBuffer for strict TypeScript compatibility
      const compressedArrayBuffer = new Uint8Array(pdfBytes).buffer;
      const compressedBlob = new Blob([compressedArrayBuffer], {
        type: "application/pdf",
      });
      setCompressedSize(compressedBlob.size);

      const fileName = file.name.replace(".pdf", "_compressed.pdf");
      saveAs(compressedBlob, fileName);

      setCompressionProgress(100);

      const compressionRatio = (
        ((originalSize - compressedBlob.size) / originalSize) *
        100
      ).toFixed(1);
      toast.success(
        `PDF compressed successfully! Reduced by ${compressionRatio}%`
      );
    } catch (error) {
      console.error("Compression error:", error);
      toast.error("Failed to compress PDF. Please try again.");
    } finally {
      setIsCompressing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " bytes";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / 1024 / 1024).toFixed(2) + " MB";
  };

  const getCompressionRatio = () => {
    if (originalSize && compressedSize) {
      return (((originalSize - compressedSize) / originalSize) * 100).toFixed(
        1
      );
    }
    return "0";
  };

  return (
    <div className="tool-card max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold gradient-text mb-2">
          PDF Compressor
        </h2>
        <p className="text-muted-foreground">
          Reduce PDF file size while maintaining quality
        </p>
      </div>

      {!file ? (
        <FileUpload
          onFilesSelected={handleFileSelect}
          title="Upload PDF to Compress"
          description="Choose a PDF file to reduce its size"
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="text-center">
              <h3 className="font-semibold text-lg mb-2">Original Size</h3>
              <div className="text-2xl font-bold text-primary">
                {formatFileSize(originalSize)}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{file.name}</p>
            </div>

            {compressedSize > 0 && (
              <div className="text-center">
                <h3 className="font-semibold text-lg mb-2">Compressed Size</h3>
                <div className="text-2xl font-bold text-accent">
                  {formatFileSize(compressedSize)}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Reduced by {getCompressionRatio()}%
                </p>
              </div>
            )}
          </div>

          {isCompressing && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Compressing PDF...</span>
                <span>{compressionProgress}%</span>
              </div>
              <Progress value={compressionProgress} className="w-full" />
            </div>
          )}

          <div className="flex items-center justify-center space-x-4">
            <Button
              onClick={compressPDF}
              disabled={isCompressing}
              className="btn-gradient"
            >
              {isCompressing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Compressing...
                </>
              ) : (
                <>
                  <Minimize2 className="w-4 h-4 mr-2" />
                  Compress PDF
                </>
              )}
            </Button>

            <Button onClick={() => setFile(null)} variant="outline">
              Upload New PDF
            </Button>
          </div>

          {compressedSize > 0 && !isCompressing && (
            <div className="text-center p-4 bg-accent/10 rounded-lg border">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Download className="w-5 h-5 text-accent" />
                <span className="font-medium">Compression Complete!</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your compressed PDF has been downloaded automatically. File size
                reduced from {formatFileSize(originalSize)} to{" "}
                {formatFileSize(compressedSize)}.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
