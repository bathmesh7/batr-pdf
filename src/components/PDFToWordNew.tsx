import { useState } from "react";
import { saveAs } from "file-saver";
import { FileText, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileUpload } from "./FileUpload";
import { toast } from "sonner";
import * as pdfjsLib from "pdfjs-dist";

// Set worker path
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

export const PDFToWord = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedText, setConvertedText] = useState<string>("");

  const handleFileSelect = (files: File[]) => {
    if (files[0]) {
      setFile(files[0]);
      setConvertedText("");
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      let extractedText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        // content.items is Array<{str: string, ...}>
        const strings = (content.items as Array<{ str: string }>).map(
          (item) => item.str
        );
        extractedText += `\n--- Page ${i} ---\n`;
        extractedText += strings.join(" ") + "\n";
      }
      return extractedText;
    } catch (error) {
      console.error("Error extracting text from PDF:", error);
      throw new Error("Failed to extract text from PDF");
    }
  };

  const convertToWord = async () => {
    if (!file) return;

    setIsConverting(true);
    try {
      const text = await extractTextFromPDF(file);
      setConvertedText(text);

      // Create a simple text document (RTF format for better compatibility)
      const rtfContent = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}
\\f0\\fs24 ${text.replace(/\n/g, "\\par ")}}`;

      const blob = new Blob([rtfContent], {
        type: "application/rtf",
      });

      const fileName = file.name.replace(".pdf", ".rtf");
      saveAs(blob, fileName);

      toast.success("PDF converted to Word format successfully!");
    } catch (error) {
      console.error("Conversion error:", error);
      toast.error("Failed to convert PDF. Please try again.");
    } finally {
      setIsConverting(false);
    }
  };

  const downloadText = () => {
    if (!convertedText) return;

    const blob = new Blob([convertedText], { type: "text/plain" });
    const fileName = file?.name.replace(".pdf", ".txt") || "converted-text.txt";
    saveAs(blob, fileName);
    toast.success("Text file downloaded!");
  };

  return (
    <div className="tool-card max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold gradient-text mb-2">
          PDF to Word Converter
        </h2>
        <p className="text-muted-foreground">
          Convert your PDF files to editable Word documents
        </p>
      </div>

      {!file ? (
        <FileUpload
          onFilesSelected={handleFileSelect}
          title="Upload PDF for Conversion"
          description="Choose a PDF file to convert to Word format"
        />
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={convertToWord}
                disabled={isConverting}
                className="btn-gradient"
              >
                {isConverting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Convert to Word
                  </>
                )}
              </Button>
              <Button onClick={() => setFile(null)} variant="outline">
                Upload New PDF
              </Button>
            </div>
          </div>

          {convertedText && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Extracted Text Preview</h3>
                <Button onClick={downloadText} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download Text
                </Button>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg border max-h-64 overflow-y-auto">
                <pre className="text-sm whitespace-pre-wrap font-mono">
                  {convertedText}
                </pre>
              </div>
              <div className="text-sm text-muted-foreground text-center">
                <p>
                  ✅ Conversion completed! The Word-compatible file has been
                  downloaded.
                </p>
                <p className="mt-1">
                  Note: This demo shows simplified text extraction. Production
                  versions would use advanced OCR.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
