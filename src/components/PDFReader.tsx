import { useState, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export const PDFReader = () => {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.2);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    // Validate file type
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      toast.error("Please select a valid PDF file");
      return;
    }

    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast.error("File is too large. Maximum size is 50MB");
      return;
    }

    console.log(
      "Loading PDF:",
      file.name,
      "Size:",
      file.size,
      "Type:",
      file.type
    );
    setIsLoading(true);
    setPdfFile(file);
    setPageNumber(1);
    setNumPages(0);

    // Use URL.createObjectURL for better performance
    const fileUrl = URL.createObjectURL(file);
    setPdfData(fileUrl);
    console.log("PDF file URL created:", fileUrl);
  };

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    console.log("PDF loaded successfully. Pages:", numPages);
    setNumPages(numPages);
    setPageNumber(1);
    setIsLoading(false);
    toast.success(
      `PDF loaded! ${numPages} page${numPages > 1 ? "s" : ""} found.`
    );
  };

  const onDocumentLoadError = (error: any) => {
    console.error("PDF loading error:", error);
    console.error("Error details:", {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
    });
    setIsLoading(false);
    setNumPages(0);
    toast.error(`Failed to load PDF: ${error?.message || "Unknown error"}`);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = () => {
    setPdfFile(null);
    setPdfData(null);
    setNumPages(0);
    setPageNumber(1);
    setScale(1.2);
    setIsLoading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const goToPreviousPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));
  };

  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 3.0));
  };

  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.5));
  };

  const handleDownload = () => {
    if (pdfFile) {
      try {
        const url = URL.createObjectURL(pdfFile);
        const a = document.createElement("a");
        a.href = url;
        a.download = pdfFile.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("Download started!");
      } catch (error) {
        console.error("Download error:", error);
        toast.error("Failed to download PDF");
      }
    }
  };

  if (!pdfFile) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Card className="p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <FileText className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold gradient-text mb-2">
              PDF Reader
            </h2>
            <p className="text-muted-foreground">
              Upload and view PDF documents with ease
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="space-y-4">
            <div
              onClick={handleUploadClick}
              className="border-2 border-dashed border-border hover:border-primary rounded-lg p-12 text-center cursor-pointer transition-all hover:bg-primary/5"
            >
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-lg font-medium mb-2">Click to upload PDF</p>
              <p className="text-sm text-muted-foreground">
                or drag and drop a PDF file here
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Maximum file size: 50MB
              </p>
            </div>

            <Button onClick={handleUploadClick} className="w-full" size="lg">
              <FileText className="w-4 h-4 mr-2" />
              Choose PDF File
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Card className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b">
          <div className="flex-1">
            <h2 className="text-2xl font-bold gradient-text mb-1">
              PDF Reader
            </h2>
            <p className="text-sm text-muted-foreground">
              {pdfFile.name}{" "}
              {numPages > 0 && `• ${numPages} page${numPages > 1 ? "s" : ""}`}
            </p>
          </div>
          <Button onClick={handleReset} variant="outline">
            Upload New PDF
          </Button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 p-4 bg-muted/30 rounded-lg">
          {/* Navigation */}
          <div className="flex items-center gap-2">
            <Button
              onClick={goToPreviousPage}
              disabled={pageNumber <= 1 || isLoading}
              variant="outline"
              size="sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="px-4 py-2 bg-background rounded-md border min-w-[100px] text-center">
              <span className="text-sm font-medium">
                {isLoading ? "..." : `${pageNumber} / ${numPages}`}
              </span>
            </div>
            <Button
              onClick={goToNextPage}
              disabled={pageNumber >= numPages || isLoading}
              variant="outline"
              size="sm"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2">
            <Button
              onClick={zoomOut}
              disabled={scale <= 0.5 || isLoading}
              variant="outline"
              size="sm"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <div className="px-4 py-2 bg-background rounded-md border min-w-[80px] text-center">
              <span className="text-sm font-medium">
                {Math.round(scale * 100)}%
              </span>
            </div>
            <Button
              onClick={zoomIn}
              disabled={scale >= 3.0 || isLoading}
              variant="outline"
              size="sm"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              onClick={handleDownload}
              variant="outline"
              size="sm"
              disabled={isLoading}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div
          className="border rounded-lg overflow-auto bg-muted/10 p-6"
          style={{ maxHeight: "70vh" }}
        >
          <div className="flex justify-center min-h-[500px]">
            {pdfData ? (
              <Document
                file={pdfData}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="flex flex-col items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                    <p className="text-sm text-muted-foreground">
                      Loading document...
                    </p>
                  </div>
                }
                error={
                  <div className="flex flex-col items-center justify-center py-20 text-destructive">
                    <FileText className="w-12 h-12 mb-4 opacity-50" />
                    <p className="font-semibold mb-2">Failed to load PDF</p>
                    <p className="text-sm mb-4">
                      The file might be corrupted or encrypted
                    </p>
                    <Button onClick={handleReset} variant="outline" size="sm">
                      Try Another File
                    </Button>
                  </div>
                }
              >
                <Page
                  key={`page_${pageNumber}`}
                  pageNumber={pageNumber}
                  scale={scale}
                  renderAnnotationLayer={false}
                  renderTextLayer={false}
                  width={Math.min(window.innerWidth * 0.8, 800)}
                  loading={
                    <div className="flex items-center justify-center p-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  }
                  error={
                    <div className="flex flex-col items-center justify-center p-12 text-destructive">
                      <p className="text-sm">
                        Failed to render page {pageNumber}
                      </p>
                      <Button
                        onClick={() => setPageNumber(1)}
                        variant="outline"
                        size="sm"
                        className="mt-4"
                      >
                        Go to First Page
                      </Button>
                    </div>
                  }
                />
              </Document>
            ) : isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
                <p className="text-sm text-muted-foreground">Loading PDF...</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Page Info */}
        {numPages > 0 && !isLoading && (
          <div className="mt-4 text-center text-sm text-muted-foreground">
            Viewing page {pageNumber} of {numPages}
          </div>
        )}
      </Card>
    </div>
  );
};
