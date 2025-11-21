import { useState } from "react";
import { getDocument, GlobalWorkerOptions, version } from "pdfjs-dist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Image as ImageIcon, Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Set worker for pdf.js
GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${version}/build/pdf.worker.min.js`;

type ImageFormat = "png" | "jpeg";

export default function PDFToImage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [imageFormat, setImageFormat] = useState<ImageFormat>("png");
  const [quality, setQuality] = useState(92);
  const [scale, setScale] = useState(2);
  const [isProcessing, setIsProcessing] = useState(false);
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
      const pdf = await getDocument({ data: arrayBuffer }).promise;
      const pageCount = pdf.numPages;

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

  const convertToImages = async () => {
    if (!pdfFile) return;

    setIsProcessing(true);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await getDocument({ data: arrayBuffer }).promise;

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) continue;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;

        // Convert canvas to blob with a small delay for browser processing
        await new Promise((resolve) => setTimeout(resolve, 100));

        const blob: Blob | null = await new Promise((resolve) => {
          if (imageFormat === "png") {
            canvas.toBlob((b) => resolve(b), "image/png");
          } else {
            canvas.toBlob((b) => resolve(b), "image/jpeg", quality / 100);
          }
        });

        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `${pdfFile.name.replace(
            ".pdf",
            ""
          )}_page_${pageNum}.${imageFormat}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          // Delay to allow download to start
          await new Promise((resolve) => setTimeout(resolve, 200));
          URL.revokeObjectURL(url);
        }
      }

      toast({
        title: "Success!",
        description: `Converted ${totalPages} page(s) to ${imageFormat.toUpperCase()}`,
      });

      setPdfFile(null);
      setTotalPages(0);
    } catch (error) {
      console.error("Error converting PDF to images:", error);
      toast({
        title: "Conversion Failed",
        description: "Failed to convert PDF to images",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">
          PDF to Image Converter
        </h2>
        <p className="text-muted-foreground">
          Convert each PDF page to PNG or JPG images
        </p>
      </div>

      <Card className="p-8 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <label
          htmlFor="pdf-to-image-upload"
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
            id="pdf-to-image-upload"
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
              <ImageIcon className="w-6 h-6 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">{pdfFile.name}</p>
                <p className="text-sm text-muted-foreground">
                  {totalPages} {totalPages === 1 ? "page" : "pages"} • Will
                  create {totalPages} image files
                </p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Image Format</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={imageFormat === "png" ? "default" : "outline"}
                      onClick={() => setImageFormat("png")}
                      className="flex-1"
                    >
                      PNG (Lossless)
                    </Button>
                    <Button
                      variant={imageFormat === "jpeg" ? "default" : "outline"}
                      onClick={() => setImageFormat("jpeg")}
                      className="flex-1"
                    >
                      JPEG (Smaller)
                    </Button>
                  </div>
                </div>

                {imageFormat === "jpeg" && (
                  <div className="space-y-2">
                    <Label htmlFor="quality">JPEG Quality: {quality}%</Label>
                    <input
                      id="quality"
                      type="range"
                      min="50"
                      max="100"
                      step="5"
                      value={quality}
                      onChange={(e) => setQuality(parseInt(e.target.value))}
                      className="w-full"
                      title="Adjust JPEG quality"
                      aria-label="JPEG Quality slider"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Smaller file</span>
                      <span>Better quality</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="scale">Resolution Scale: {scale}x</Label>
                  <input
                    id="scale"
                    type="range"
                    min="1"
                    max="4"
                    step="0.5"
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="w-full"
                    title="Adjust resolution scale"
                    aria-label="Resolution scale slider"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Faster (1x)</span>
                    <span>Higher quality (4x)</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="text-sm">
                    <strong>Output:</strong> {totalPages} ×{" "}
                    {imageFormat.toUpperCase()} files
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Resolution: {scale}x scale
                    {imageFormat === "jpeg" && ` • Quality: ${quality}%`}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button
                onClick={convertToImages}
                disabled={isProcessing}
                className="flex-1"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Converting Pages...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Convert to {imageFormat.toUpperCase()}
                  </>
                )}
              </Button>
              <Button
                onClick={() => {
                  setPdfFile(null);
                  setTotalPages(0);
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
      )}

      {!pdfFile && (
        <div className="text-center py-12 text-muted-foreground">
          <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No PDF loaded yet. Upload a file to get started.</p>
        </div>
      )}
    </div>
  );
}
