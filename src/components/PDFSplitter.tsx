import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Upload, Scissors, Loader2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PDFSplitter() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pageRanges, setPageRanges] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [splitMode, setSplitMode] = useState<"range" | "individual">("range");
  const { toast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid File",
        description: "Please upload a PDF file",
        variant: "destructive",
      });
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();

      setPdfFile(file);
      setTotalPages(pageCount);

      toast({
        title: "PDF Loaded",
        description: `${file.name} (${pageCount} pages)`,
      });
    } catch (error) {
      toast({
        title: "Error Reading PDF",
        description: "Failed to read the PDF file",
        variant: "destructive",
      });
    }

    e.target.value = "";
  };

  const parsePageRanges = (rangeString: string): number[][] => {
    const ranges: number[][] = [];
    const parts = rangeString.split(",").map((s) => s.trim());

    for (const part of parts) {
      if (part.includes("-")) {
        const [start, end] = part.split("-").map((n) => parseInt(n.trim()));
        if (
          !isNaN(start) &&
          !isNaN(end) &&
          start <= end &&
          start >= 1 &&
          end <= totalPages
        ) {
          ranges.push([start, end]);
        }
      } else {
        const page = parseInt(part.trim());
        if (!isNaN(page) && page >= 1 && page <= totalPages) {
          ranges.push([page, page]);
        }
      }
    }

    return ranges;
  };

  const splitPDF = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      let ranges: number[][];

      if (splitMode === "individual") {
        // Split into individual pages
        ranges = Array.from({ length: totalPages }, (_, i) => [i + 1, i + 1]);
      } else {
        // Parse user-provided ranges
        ranges = parsePageRanges(pageRanges);

        if (ranges.length === 0) {
          toast({
            title: "Invalid Range",
            description:
              "Please enter valid page ranges (e.g., 1-5, 10, 15-20)",
            variant: "destructive",
          });
          setIsProcessing(false);
          return;
        }
      }

      for (let i = 0; i < ranges.length; i++) {
        const [start, end] = ranges[i];
        const newPdf = await PDFDocument.create();

        // Copy pages from start to end (inclusive)
        const pagesToCopy = [];
        for (let pageIdx = start - 1; pageIdx < end; pageIdx++) {
          pagesToCopy.push(pageIdx);
        }

        const pages = await newPdf.copyPages(pdfDoc, pagesToCopy);
        pages.forEach((page) => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;

        if (splitMode === "individual") {
          link.download = `${pdfFile.name.replace(
            ".pdf",
            ""
          )}_page_${start}.pdf`;
        } else {
          link.download = `${pdfFile.name.replace(
            ".pdf",
            ""
          )}_pages_${start}-${end}.pdf`;
        }

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Add delay between downloads
        await new Promise((resolve) => setTimeout(resolve, 300));
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Success!",
        description: `Created ${ranges.length} PDF ${
          ranges.length === 1 ? "file" : "files"
        }`,
      });

      setPdfFile(null);
      setTotalPages(0);
      setPageRanges("");
    } catch (error) {
      console.error("Error splitting PDF:", error);
      toast({
        title: "Split Failed",
        description: "Failed to split the PDF file",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">PDF Splitter</h2>
        <p className="text-muted-foreground">
          Split PDF into multiple files by page ranges
        </p>
      </div>

      <Card className="p-8 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <label
          htmlFor="pdf-split-upload"
          className="flex flex-col items-center justify-center cursor-pointer space-y-4"
        >
          <Upload className="w-16 h-16 text-primary" />
          <div className="text-center">
            <p className="text-lg font-semibold">Upload PDF File</p>
            <p className="text-sm text-muted-foreground">
              Click to browse or drag and drop
            </p>
          </div>
          <input
            id="pdf-split-upload"
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </Card>

      {pdfFile && (
        <Card className="p-6">
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
              <FileText className="w-6 h-6 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">{pdfFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {totalPages} {totalPages === 1 ? "page" : "pages"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <Button
                  onClick={() => setSplitMode("range")}
                  variant={splitMode === "range" ? "default" : "outline"}
                  className="flex-1"
                >
                  By Page Ranges
                </Button>
                <Button
                  onClick={() => setSplitMode("individual")}
                  variant={splitMode === "individual" ? "default" : "outline"}
                  className="flex-1"
                >
                  Individual Pages
                </Button>
              </div>

              {splitMode === "range" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Page Ranges (e.g., 1-5, 10, 15-20)
                  </label>
                  <Input
                    type="text"
                    placeholder="1-5, 10, 15-20"
                    value={pageRanges}
                    onChange={(e) => setPageRanges(e.target.value)}
                    className="font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate ranges with commas. Each range will create a
                    separate PDF file.
                  </p>
                </div>
              )}

              {splitMode === "individual" && (
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="text-sm text-center">
                    This will create {totalPages} separate PDF files, one for
                    each page
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={splitPDF}
                  disabled={
                    isProcessing ||
                    (splitMode === "range" && !pageRanges.trim())
                  }
                  className="flex-1"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Splitting PDF...
                    </>
                  ) : (
                    <>
                      <Scissors className="w-4 h-4 mr-2" />
                      Split PDF
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => {
                    setPdfFile(null);
                    setTotalPages(0);
                    setPageRanges("");
                  }}
                  variant="outline"
                  size="lg"
                  disabled={isProcessing}
                >
                  Clear
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {!pdfFile && (
        <div className="text-center py-12 text-muted-foreground">
          <Scissors className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No PDF loaded yet. Upload a file to get started.</p>
        </div>
      )}
    </div>
  );
}
