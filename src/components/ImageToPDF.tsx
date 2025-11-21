import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Upload,
  Image as ImageIcon,
  Trash2,
  ArrowUp,
  ArrowDown,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  name: string;
}

export default function ImageToPDF() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];

    files.forEach((file: File) => {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid File",
          description: `${file.name} is not an image file`,
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const newImage: ImageFile = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: event.target?.result as string,
          name: file.name,
        };

        setImages((prev) => [...prev, newImage]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";

    toast({
      title: "Images Added",
      description: `${files.length} image(s) added`,
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newImages = [...images];
    [newImages[index - 1], newImages[index]] = [
      newImages[index],
      newImages[index - 1],
    ];
    setImages(newImages);
  };

  const moveDown = (index: number) => {
    if (index === images.length - 1) return;
    const newImages = [...images];
    [newImages[index], newImages[index + 1]] = [
      newImages[index + 1],
      newImages[index],
    ];
    setImages(newImages);
  };

  const convertToPDF = async () => {
    if (images.length === 0) {
      toast({
        title: "No Images",
        description: "Please add at least one image",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const imageFile of images) {
        const imageBytes = await imageFile.file.arrayBuffer();
        let image;

        if (imageFile.file.type === "image/png") {
          image = await pdfDoc.embedPng(imageBytes);
        } else if (
          imageFile.file.type === "image/jpeg" ||
          imageFile.file.type === "image/jpg"
        ) {
          image = await pdfDoc.embedJpg(imageBytes);
        } else {
          // Convert other formats to PNG first
          const img = new Image();
          img.src = imageFile.preview;
          await new Promise((resolve) => {
            img.onload = resolve;
          });

          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0);

          const pngDataUrl = canvas.toDataURL("image/png");
          const pngBytes = await fetch(pngDataUrl).then((res) =>
            res.arrayBuffer()
          );
          image = await pdfDoc.embedPng(pngBytes);
        }

        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "images-to-pdf.pdf";
      link.click();

      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: `Converted ${images.length} image(s) to PDF`,
      });

      setImages([]);
    } catch (error) {
      console.error("Error converting to PDF:", error);
      toast({
        title: "Conversion Failed",
        description: "Failed to convert images to PDF",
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
          Image to PDF Converter
        </h2>
        <p className="text-muted-foreground">
          Convert JPG, PNG, and other images to PDF format
        </p>
      </div>

      <Card className="p-8 border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors">
        <label
          htmlFor="image-upload"
          className="flex flex-col items-center justify-center cursor-pointer space-y-4"
        >
          <Upload className="w-16 h-16 text-primary" />
          <div className="text-center">
            <p className="text-lg font-semibold">Upload Images</p>
            <p className="text-sm text-muted-foreground">
              Click to browse or drag and drop (JPG, PNG, GIF, WebP)
            </p>
          </div>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </Card>

      {images.length > 0 && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Images ({images.length})
              </h3>
              <p className="text-sm text-muted-foreground">
                Reorder images to change page order
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="relative group rounded-lg border overflow-hidden bg-muted/50"
                >
                  <img
                    src={image.preview}
                    alt={image.name}
                    className="w-full h-40 object-cover"
                  />

                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className="h-8 w-8 p-0"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => moveDown(index)}
                      disabled={index === images.length - 1}
                      className="h-8 w-8 p-0"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => removeImage(image.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="p-2 bg-background">
                    <p className="text-xs truncate">{image.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Page {index + 1}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                onClick={convertToPDF}
                disabled={isProcessing || images.length === 0}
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
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Convert {images.length} Image
                    {images.length !== 1 ? "s" : ""} to PDF
                  </>
                )}
              </Button>
              <Button
                onClick={() => setImages([])}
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

      {images.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No images added yet. Upload images to get started.</p>
        </div>
      )}
    </div>
  );
}
