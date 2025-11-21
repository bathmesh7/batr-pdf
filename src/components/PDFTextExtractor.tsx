import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2, Download, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as pdfjsLib from "pdfjs-dist";

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

export default function PDFTextExtractor() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [pageCount, setPageCount] = useState(0);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = e.target as HTMLInputElement;
    const uploadedFile = target.files?.[0];
    if (!uploadedFile || !uploadedFile.type.includes("pdf")) {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    setFile(uploadedFile);
    target.value = "";
  };

  const extractText = async () => {
    if (!file) return;

    setIsProcessing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setPageCount(pdf.numPages);

      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(" ");

        fullText += `\n\n--- Page ${i} ---\n\n${pageText}`;
      }

      setExtractedText(fullText.trim());

      toast({
        title: "Text Extracted",
        description: `Successfully extracted text from ${pdf.numPages} pages`,
      });
    } catch (error) {
      toast({
        title: "Extraction Failed",
        description:
          error instanceof Error ? error.message : "Failed to extract text",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadText = () => {
    if (!extractedText) return;

    const blob = new Blob([extractedText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      file?.name.replace(".pdf", "_extracted.txt") || "extracted_text.txt";
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Downloaded",
      description: "Text file has been downloaded",
    });
  };

  const copyToClipboard = async () => {
    if (!extractedText) return;

    try {
      await navigator.clipboard.writeText(extractedText);
      toast({
        title: "Copied",
        description: "Text copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy text to clipboard",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">PDF Text Extractor</h2>
        <p className="text-muted-foreground">
          Extract all text content from PDF documents
        </p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          <div className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors rounded-lg p-8">
            <label
              htmlFor="pdf-text-upload"
              className="flex flex-col items-center justify-center cursor-pointer space-y-4"
            >
              <Upload className="w-16 h-16 text-primary" />
              <div className="text-center">
                <p className="text-lg font-semibold">Upload PDF</p>
                <p className="text-sm text-muted-foreground">
                  Click to browse or drag and drop
                </p>
              </div>
              <input
                id="pdf-text-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {file && (
            <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                    {pageCount > 0 && ` • ${pageCount} pages`}
                  </p>
                </div>
              </div>
            </div>
          )}

          <Button
            onClick={extractText}
            disabled={!file || isProcessing}
            className="w-full"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Extracting Text...
              </>
            ) : (
              <>
                <FileText className="w-4 h-4 mr-2" />
                Extract Text
              </>
            )}
          </Button>
        </div>
      </Card>

      {extractedText && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Extracted Text</h3>
              <div className="flex gap-2">
                <Button onClick={copyToClipboard} variant="outline" size="sm">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button onClick={downloadText} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>

            <Textarea
              value={extractedText}
              readOnly
              className="min-h-[400px] font-mono text-sm"
              placeholder="Extracted text will appear here..."
            />

            <div className="text-sm text-muted-foreground">
              <p>
                Character count: {extractedText.length.toLocaleString()} • Word
                count:{" "}
                {extractedText
                  .split(/\s+/)
                  .filter((w) => w)
                  .length.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
