import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2, Download, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

type DocumentType = "docx" | "xlsx" | "pptx";

export default function OfficeToPDF() {
  const [documentType, setDocumentType] = useState<DocumentType>("docx");
  const [file, setFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    const extension = uploadedFile.name.split(".").pop()?.toLowerCase();

    if (
      !["docx", "xlsx", "pptx", "doc", "xls", "ppt"].includes(extension || "")
    ) {
      toast({
        title: "Invalid File",
        description: "Please upload a Word, Excel, or PowerPoint file",
        variant: "destructive",
      });
      return;
    }

    setFile(uploadedFile);

    // Auto-detect document type
    if (extension === "docx" || extension === "doc") {
      setDocumentType("docx");
    } else if (extension === "xlsx" || extension === "xls") {
      setDocumentType("xlsx");
    } else if (extension === "pptx" || extension === "ppt") {
      setDocumentType("pptx");
    }

    // For demo purposes, we'll extract text if possible
    // In a real app, you'd use libraries like mammoth.js for DOCX
    try {
      const reader = new FileReader();
      reader.onload = (event: ProgressEvent<FileReader>) => {
        const text = event.target?.result as string;
        setTextContent(text.substring(0, 1000) + "..."); // Preview
      };
      reader.readAsText(uploadedFile);
    } catch {
      setTextContent("Binary file - content preview not available");
    }

    toast({
      title: "File Loaded",
      description: uploadedFile.name,
    });

    e.target.value = "";
  };

  const convertToPDF = async () => {
    if (!file && !textContent) {
      toast({
        title: "No Content",
        description: "Please upload a file or enter text",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      let page = pdfDoc.addPage([595, 842]); // A4 size
      const { width, height } = page.getSize();

      const fontSize = 12;
      const lineHeight = 18;
      const margin = 50;
      const maxWidth = width - 2 * margin;
      let yPosition = height - margin;

      // Add title
      const title = file ? file.name : `${documentType.toUpperCase()} to PDF`;
      page.drawText(title, {
        x: margin,
        y: yPosition,
        size: 18,
        font: boldFont,
        color: rgb(0, 0.2, 0.6),
      });
      yPosition -= 40;

      // Add conversion notice
      page.drawText("Document Conversion Preview", {
        x: margin,
        y: yPosition,
        size: 10,
        font: font,
        color: rgb(0.5, 0.5, 0.5),
      });
      yPosition -= 30;

      // Add content
      const content =
        textContent ||
        `This is a ${documentType.toUpperCase()} file converted to PDF.

Note: This is a client-side demo conversion. For full Office document conversion with formatting, 
images, and layout preservation, a server-side solution or dedicated library is recommended.

File Information:
- Name: ${file?.name || "Unknown"}
- Size: ${file ? (file.size / 1024).toFixed(2) + " KB" : "Unknown"}
- Type: ${documentType.toUpperCase()}

For production use, consider:
1. Using dedicated conversion services (like Aspose, CloudConvert API)
2. Server-side processing with LibreOffice
3. Microsoft Graph API for Office 365 integration

This demo creates a basic PDF with the document information.`;

      const lines = content.split("\n");

      for (const line of lines) {
        if (yPosition < margin + lineHeight) {
          page = pdfDoc.addPage([595, 842]);
          yPosition = height - margin;
        }

        // Word wrap for long lines
        const words = line.split(" ");
        let currentLine = "";

        for (const word of words) {
          const testLine = currentLine + (currentLine ? " " : "") + word;
          const testWidth = font.widthOfTextAtSize(testLine, fontSize);

          if (testWidth > maxWidth && currentLine) {
            page.drawText(currentLine, {
              x: margin,
              y: yPosition,
              size: fontSize,
              font: font,
              color: rgb(0, 0, 0),
            });
            yPosition -= lineHeight;
            currentLine = word;

            if (yPosition < margin + lineHeight) {
              page = pdfDoc.addPage([595, 842]);
              yPosition = height - margin;
            }
          } else {
            currentLine = testLine;
          }
        }

        if (currentLine) {
          page.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font: font,
            color: rgb(0, 0, 0),
          });
          yPosition -= lineHeight;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = file
        ? file.name.replace(/\.(docx?|xlsx?|pptx?)$/i, ".pdf")
        : `converted-${documentType}.pdf`;
      link.click();

      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: `${documentType.toUpperCase()} converted to PDF`,
      });
    } catch (error) {
      console.error("Error converting to PDF:", error);
      toast({
        title: "Conversion Failed",
        description: "Failed to convert document to PDF",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getAcceptTypes = () => {
    switch (documentType) {
      case "docx":
        return ".doc,.docx";
      case "xlsx":
        return ".xls,.xlsx";
      case "pptx":
        return ".ppt,.pptx";
      default:
        return ".doc,.docx,.xls,.xlsx,.ppt,.pptx";
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">
          Office to PDF Converter
        </h2>
        <p className="text-muted-foreground">
          Convert Word, Excel, and PowerPoint files to PDF
        </p>
      </div>

      <Card className="p-4 bg-amber-500/10 border-amber-500/20">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-amber-900 dark:text-amber-100">
              Demo Version
            </p>
            <p className="text-amber-800 dark:text-amber-200">
              This is a client-side demo. Full Office conversion with formatting
              preservation requires server-side processing or dedicated APIs.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Document Type</Label>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={documentType === "docx" ? "default" : "outline"}
                onClick={() => setDocumentType("docx")}
              >
                📄 Word
              </Button>
              <Button
                variant={documentType === "xlsx" ? "default" : "outline"}
                onClick={() => setDocumentType("xlsx")}
              >
                📊 Excel
              </Button>
              <Button
                variant={documentType === "pptx" ? "default" : "outline"}
                onClick={() => setDocumentType("pptx")}
              >
                📽️ PowerPoint
              </Button>
            </div>
          </div>

          <div className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors rounded-lg p-8">
            <label
              htmlFor="office-file-upload"
              className="flex flex-col items-center justify-center cursor-pointer space-y-4"
            >
              <Upload className="w-16 h-16 text-primary" />
              <div className="text-center">
                <p className="text-lg font-semibold">Upload Office Document</p>
                <p className="text-sm text-muted-foreground">
                  {documentType === "docx" && ".doc, .docx files"}
                  {documentType === "xlsx" && ".xls, .xlsx files"}
                  {documentType === "pptx" && ".ppt, .pptx files"}
                </p>
              </div>
              <input
                id="office-file-upload"
                type="file"
                accept={getAcceptTypes()}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {file && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <FileText className="w-6 h-6 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(file.size / 1024).toFixed(2)} KB •{" "}
                  {documentType.toUpperCase()}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="text-content">Additional Text (Optional)</Label>
            <Textarea
              id="text-content"
              placeholder="Add custom text to include in the PDF..."
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              className="min-h-[150px]"
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={convertToPDF}
              disabled={isProcessing || (!file && !textContent)}
              className="flex-1"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Converting to PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Convert to PDF
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                setFile(null);
                setTextContent("");
              }}
              variant="outline"
              size="lg"
              disabled={isProcessing}
            >
              Clear
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-muted/30">
        <h3 className="font-semibold mb-3">For Production Use:</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>
            • Use server-side conversion with LibreOffice or similar tools
          </li>
          <li>• Consider cloud APIs: Aspose, CloudConvert, Zamzar</li>
          <li>• Microsoft Graph API for Office 365 integration</li>
          <li>• Libraries: mammoth.js (Word), xlsx (Excel), officegen</li>
        </ul>
      </Card>
    </div>
  );
}
