import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Image as ImageIcon, Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompressedImage {
  original: File;
  compressed: Blob;
  originalSize: number;
  compressedSize: number;
  preview: string;
}

export default function ImageCompressor() {
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [quality, setQuality] = useState(80);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const compressImage = async (file: File, quality: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const img = new Image();

        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Failed to get canvas context"));
            return;
          }

          ctx.drawImage(img, 0, 0);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error("Failed to compress image"));
              }
            },
            "image/jpeg",
            quality / 100
          );
        };

        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = e.target?.result as string;
      };

      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];

    if (files.length === 0) return;

    setIsProcessing(true);

    try {
      const compressedImages: CompressedImage[] = [];

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          toast({
            title: "Invalid File",
            description: `${file.name} is not an image file`,
            variant: "destructive",
          });
          continue;
        }

        try {
          const compressed = await compressImage(file, quality);
          const preview = URL.createObjectURL(compressed);

          compressedImages.push({
            original: file,
            compressed,
            originalSize: file.size,
            compressedSize: compressed.size,
            preview,
          });
        } catch (error) {
          console.error(`Failed to compress ${file.name}:`, error);
          toast({
            title: "Compression Failed",
            description: `Failed to compress ${file.name}`,
            variant: "destructive",
          });
        }
      }

      setImages((prev) => [...prev, ...compressedImages]);

      const totalSaved = compressedImages.reduce(
        (sum, img) => sum + (img.originalSize - img.compressedSize),
        0
      );

      toast({
        title: "Images Compressed",
        description: `Saved ${formatBytes(totalSaved)} (${
          compressedImages.length
        } images)`,
      });
    } finally {
      setIsProcessing(false);
      e.target.value = "";
    }
  };

  const downloadImage = (image: CompressedImage) => {
    const url = URL.createObjectURL(image.compressed);
    const link = document.createElement("a");
    link.href = url;
    link.download = `compressed_${image.original.name.replace(
      /\.[^/.]+$/,
      ""
    )}.jpg`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Downloaded",
      description: `${image.original.name} downloaded`,
    });
  };

  const downloadAll = () => {
    images.forEach((image) => {
      setTimeout(() => downloadImage(image), 100);
    });
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const calculateSavings = (original: number, compressed: number): number => {
    return Math.round(((original - compressed) / original) * 100);
  };

  const totalOriginalSize = images.reduce(
    (sum, img) => sum + img.originalSize,
    0
  );
  const totalCompressedSize = images.reduce(
    (sum, img) => sum + img.compressedSize,
    0
  );
  const totalSavings = totalOriginalSize - totalCompressedSize;

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">Image Compressor</h2>
        <p className="text-muted-foreground">
          Reduce image file size while maintaining quality
        </p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quality-slider">
              Compression Quality: {quality}%
            </Label>
            <input
              id="quality-slider"
              type="range"
              min="10"
              max="100"
              step="5"
              value={quality}
              onChange={(e) => setQuality(parseInt(e.target.value))}
              className="w-full"
              title="Adjust compression quality"
              aria-label="Compression quality slider"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Smallest file (10%)</span>
              <span>Best quality (100%)</span>
            </div>
          </div>

          <div className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors rounded-lg p-8">
            <label
              htmlFor="image-compress-upload"
              className="flex flex-col items-center justify-center cursor-pointer space-y-4"
            >
              <Upload className="w-16 h-16 text-primary" />
              <div className="text-center">
                <p className="text-lg font-semibold">Upload Images</p>
                <p className="text-sm text-muted-foreground">
                  Click to browse or drag and drop (JPG, PNG, WebP)
                </p>
              </div>
              <input
                id="image-compress-upload"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                disabled={isProcessing}
              />
            </label>
          </div>
        </div>
      </Card>

      {images.length > 0 && (
        <>
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Compressed Images ({images.length})
                </h3>
                <Button onClick={downloadAll} variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download All
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 rounded-lg border bg-muted/30"
                  >
                    <img
                      src={image.preview}
                      alt={image.original.name}
                      className="w-20 h-20 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {image.original.name}
                      </p>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>
                          {formatBytes(image.originalSize)} →{" "}
                          {formatBytes(image.compressedSize)}
                        </p>
                        <p className="text-green-600 font-medium">
                          Saved{" "}
                          {calculateSavings(
                            image.originalSize,
                            image.compressedSize
                          )}
                          %
                        </p>
                      </div>
                    </div>
                    <Button size="sm" onClick={() => downloadImage(image)}>
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground mb-1">
                      Original Size
                    </p>
                    <p className="text-xl font-bold">
                      {formatBytes(totalOriginalSize)}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground mb-1">
                      Compressed Size
                    </p>
                    <p className="text-xl font-bold">
                      {formatBytes(totalCompressedSize)}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <p className="text-sm text-muted-foreground mb-1">
                      Total Saved
                    </p>
                    <p className="text-xl font-bold text-green-600">
                      {formatBytes(totalSavings)}
                    </p>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => setImages([])}
                variant="outline"
                className="w-full"
              >
                Clear All
              </Button>
            </div>
          </Card>
        </>
      )}

      {images.length === 0 && !isProcessing && (
        <div className="text-center py-12 text-muted-foreground">
          <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>No images compressed yet. Upload images to get started.</p>
        </div>
      )}

      {isProcessing && (
        <div className="text-center py-12">
          <Loader2 className="w-16 h-16 mx-auto mb-4 animate-spin text-primary" />
          <p className="text-muted-foreground">Compressing images...</p>
        </div>
      )}
    </div>
  );
}
