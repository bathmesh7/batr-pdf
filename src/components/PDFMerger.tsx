import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PDFFile {
  id: string;
  file: File;
  name: string;
  pages: number;
}

export default function PDFMerger() {
  const [pdfFiles, setPdfFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    for (const file of files) {
      if (file.type !== "application/pdf") {
        toast({
          title: "Invalid File",
          description: `${file.name} is not a PDF file`,
          variant: "destructive",
        });
        continue;
      }

      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pageCount = pdfDoc.getPageCount();

        const newPdfFile: PDFFile = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          name: file.name,
          pages: pageCount,
        };

        setPdfFiles((prev) => [...prev, newPdfFile]);

        toast({
          title: "PDF Added",
          description: `${file.name} (${pageCount} pages)`,
        });
      } catch (error) {
        toast({
          title: "Error Reading PDF",
          description: `Failed to read ${file.name}`,
          variant: "destructive",
        });
      }
    }

    e.target.value = "";
  };

  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((f) => f.id !== id));
    toast({
      title: "File Removed",
      description: "PDF removed from merge list",
    });
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newFiles = [...pdfFiles];
    [newFiles[index - 1], newFiles[index]] = [
      newFiles[index],
      newFiles[index - 1],
    ];
    setPdfFiles(newFiles);
  };

  const moveDown = (index: number) => {
    if (index === pdfFiles.length - 1) return;
    const newFiles = [...pdfFiles];
    [newFiles[index], newFiles[index + 1]] = [
      newFiles[index + 1],
      newFiles[index],
    ];
    setPdfFiles(newFiles);
  };

  const mergePDFs = async () => {
    if (pdfFiles.length < 2) {
      toast({
        title: "Not Enough Files",
        description: "Please add at least 2 PDF files to merge",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const pdfFile of pdfFiles) {
        const arrayBuffer = await pdfFile.file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices()
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "merged-document.pdf";
      link.click();

      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: `Merged ${pdfFiles.length} PDFs successfully`,
      });

      setPdfFiles([]);
    } catch (error) {
      console.error("Error merging PDFs:", error);
      toast({
        title: "Merge Failed",
        description: "Failed to merge PDF files",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const totalPages = pdfFiles.reduce((sum, file) => sum + file.pages, 0);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">PDF Merger</h2>
        <p className="text-muted-foreground">
          Combine multiple PDF files into one document
        </p>
      </div>

      <Card className="p-8 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <label
          htmlFor="pdf-upload"
          className="flex flex-col items-center justify-center cursor-pointer space-y-4"
        >
          <Upload className="w-16 h-16 text-primary" />
          <div className="text-center">
            <p className="text-lg font-semibold">Upload PDF Files</p>
            <p className="text-sm text-muted-foreground">
              Click to browse or drag and drop multiple PDFs
            </p>
          </div>
          <input
            id="pdf-upload"
            type="file"
            accept=".pdf"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </Card>

      {pdfFiles.length > 0 && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Files to Merge ({pdfFiles.length})
              </h3>
              <p className="text-sm text-muted-foreground">
                Total: {totalPages} pages
              </p>
            </div>

            <div className="space-y-2">
              {pdfFiles.map((pdfFile, index) => (
                <div
                  key={pdfFile.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />

                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{pdfFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {pdfFile.pages} {pdfFile.pages === 1 ? "page" : "pages"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className="h-8 w-8 p-0"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => moveDown(index)}
                      disabled={index === pdfFiles.length - 1}
                      className="h-8 w-8 p-0"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFile(pdfFile.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={mergePDFs}
                disabled={isProcessing || pdfFiles.length < 2}
                className="flex-1"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Merging PDFs...
                  </>
                ) : (
                  `Merge ${pdfFiles.length} PDFs`
                )}
              </Button>
              <Button
                onClick={() => setPdfFiles([])}
                variant="outline"
                size="lg"
                disabled={isProcessing}
              >
                Clear All
              </Button>
            </div>
          </div>
        </Card>
      )}

      {pdfFiles.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No PDFs added yet. Upload files to get started.</p>
        </div>
      )}
    </div>
  );
}
