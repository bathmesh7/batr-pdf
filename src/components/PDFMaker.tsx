import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FilePlus, Plus, Trash2, Image as ImageIcon, Type, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { jsPDF } from "jspdf";

interface TextElement {
  id: string;
  type: "text";
  content: string;
  fontSize: number;
  color: string;
  isBold: boolean;
  isItalic: boolean;
  alignment: "left" | "center" | "right";
}

interface ImageElement {
  id: string;
  type: "image";
  imageData: string;
  width: number;
  height: number;
  name: string;
}

type Element = TextElement | ImageElement;

export default function PDFMaker() {
  const [documentTitle, setDocumentTitle] = useState("");
  const [pageSize, setPageSize] = useState<"a4" | "letter">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [elements, setElements] = useState<Element[]>([]);
  
  // Text element states
  const [textContent, setTextContent] = useState("");
  const [fontSize, setFontSize] = useState(12);
  const [textColor, setTextColor] = useState("#000000");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [alignment, setAlignment] = useState<"left" | "center" | "right">("left");
  
  // Header and Footer
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [addPageNumbers, setAddPageNumbers] = useState(false);
  
  // Watermark
  const [watermarkText, setWatermarkText] = useState("");

  const { toast } = useToast();

  const addTextElement = () => {
    if (!textContent.trim()) {
      toast({
        title: "Missing Text",
        description: "Please enter some text to add",
        variant: "destructive",
      });
      return;
    }

    const newElement: TextElement = {
      id: `text-${Date.now()}-${Math.random()}`,
      type: "text",
      content: textContent,
      fontSize,
      color: textColor,
      isBold,
      isItalic,
      alignment,
    };

    setElements([...elements, newElement]);
    setTextContent("");

    toast({
      title: "Text Added",
      description: "Text element has been added to the PDF",
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    let processedCount = 0;

    fileArray.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid File",
          description: `${file.name} is not an image file`,
          variant: "destructive",
        });
        processedCount++;
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target?.result as string;
        
        const img = new Image();
        img.onload = () => {
          const maxWidth = 150;
          const maxHeight = 150;
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = width * ratio;
            height = height * ratio;
          }

          const newImageElement: ImageElement = {
            id: `image-${Date.now()}-${Math.random()}`,
            type: "image",
            imageData,
            width,
            height,
            name: file.name,
          };

          setElements((prev) => [...prev, newImageElement]);
          processedCount++;
          
          if (processedCount === fileArray.length) {
            toast({
              title: "Images Added",
              description: `${fileArray.length} image(s) added to the PDF`,
            });
          }
        };
        img.src = imageData;
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  const removeElement = (id: string) => {
    setElements(elements.filter((el) => el.id !== id));
    toast({
      title: "Element Removed",
      description: "Element has been deleted",
    });
  };

  const moveElementUp = (index: number) => {
    if (index === 0) return;
    const newElements = [...elements];
    [newElements[index - 1], newElements[index]] = [newElements[index], newElements[index - 1]];
    setElements(newElements);
  };

  const moveElementDown = (index: number) => {
    if (index === elements.length - 1) return;
    const newElements = [...elements];
    [newElements[index], newElements[index + 1]] = [newElements[index + 1], newElements[index]];
    setElements(newElements);
  };

  const generatePDF = () => {
    if (elements.length === 0 && !documentTitle && !headerText && !footerText) {
      toast({
        title: "No Content",
        description: "Add some content before generating PDF",
        variant: "destructive",
      });
      return;
    }

    try {
      const doc = new jsPDF({
        orientation,
        unit: "mm",
        format: pageSize,
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 20;
      let yPosition = margin;

      // Add watermark if specified
      if (watermarkText) {
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(50);
        doc.text(watermarkText, pageWidth / 2, pageHeight / 2, {
          align: "center",
          angle: 45,
        });
        doc.setTextColor(0, 0, 0);
      }

      // Add header if specified
      if (headerText) {
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(headerText, pageWidth / 2, 10, { align: "center" });
        doc.setTextColor(0, 0, 0);
        yPosition = 20;
      }

      // Add document title if specified
      if (documentTitle) {
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.text(documentTitle, pageWidth / 2, yPosition, { align: "center" });
        yPosition += 15;
        doc.setFont("helvetica", "normal");
      }

      // Add all elements
      elements.forEach((element) => {
        if (element.type === "text") {
          // Check if we need a new page
          if (yPosition > pageHeight - 40) {
            doc.addPage();
            yPosition = margin;
            
            // Add header on new page
            if (headerText) {
              doc.setFontSize(10);
              doc.setTextColor(100, 100, 100);
              doc.text(headerText, pageWidth / 2, 10, { align: "center" });
              doc.setTextColor(0, 0, 0);
              yPosition = 20;
            }
          }

          doc.setFontSize(element.fontSize);
          const rgb = hexToRgb(element.color);
          doc.setTextColor(rgb.r, rgb.g, rgb.b);
          
          const fontStyle = element.isBold && element.isItalic ? "bolditalic" 
                          : element.isBold ? "bold"
                          : element.isItalic ? "italic"
                          : "normal";
          doc.setFont("helvetica", fontStyle);

          const lines = doc.splitTextToSize(element.content, pageWidth - 2 * margin);
          
          lines.forEach((line: string) => {
            if (yPosition > pageHeight - 40) {
              doc.addPage();
              yPosition = margin;
              
              if (headerText) {
                doc.setFontSize(10);
                doc.setTextColor(100, 100, 100);
                doc.text(headerText, pageWidth / 2, 10, { align: "center" });
                doc.setTextColor(0, 0, 0);
                yPosition = 20;
              }
            }

            const xPosition = element.alignment === "center" ? pageWidth / 2
                           : element.alignment === "right" ? pageWidth - margin
                           : margin;

            doc.text(line, xPosition, yPosition, { align: element.alignment });
            yPosition += element.fontSize * 0.5;
          });

          yPosition += 5;
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0);
          
        } else if (element.type === "image") {
          // Check if we need a new page
          if (yPosition + element.height > pageHeight - 40) {
            doc.addPage();
            yPosition = margin;
            
            if (headerText) {
              doc.setFontSize(10);
              doc.setTextColor(100, 100, 100);
              doc.text(headerText, pageWidth / 2, 10, { align: "center" });
              doc.setTextColor(0, 0, 0);
              yPosition = 20;
            }
          }

          const xPosition = (pageWidth - element.width) / 2;
          doc.addImage(element.imageData, "JPEG", xPosition, yPosition, element.width, element.height);
          yPosition += element.height + 10;
        }
      });

      // Add footer and page numbers to all pages
      const totalPages = doc.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        if (footerText || addPageNumbers) {
          const footerY = pageHeight - 10;
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          
          if (footerText && addPageNumbers) {
            doc.text(footerText, margin, footerY);
            doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, footerY, { align: "right" });
          } else if (footerText) {
            doc.text(footerText, pageWidth / 2, footerY, { align: "center" });
          } else if (addPageNumbers) {
            doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, footerY, { align: "center" });
          }
          
          doc.setTextColor(0, 0, 0);
        }
      }

      // Download the PDF
      const filename = documentTitle
        ? `${documentTitle.replace(/\s+/g, "-").toLowerCase()}.pdf`
        : "document.pdf";
      doc.save(filename);

      toast({
        title: "Success!",
        description: "PDF has been generated and downloaded",
      });
    } catch (error) {
      console.error("PDF Generation Error:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">PDF Maker - Professional Document Creator</h2>
        <p className="text-muted-foreground">
          Create, customize, and download professional PDF documents with text, images, headers, footers, and more
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Panel - Document Settings & Content */}
        <Card className="lg:col-span-2 p-6">
          <Tabs defaultValue="content" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="extras">Extras</TabsTrigger>
            </TabsList>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Type className="w-4 h-4" />
                  Add Text
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="textContent">Text Content</Label>
                  <Textarea
                    id="textContent"
                    placeholder="Enter your text here..."
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fontSize">Font Size</Label>
                    <Input
                      id="fontSize"
                      type="number"
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value) || 12)}
                      min="8"
                      max="72"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="textColor">Text Color</Label>
                    <Input
                      id="textColor"
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="h-10"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isBold}
                      onChange={(e) => setIsBold(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm font-bold">Bold</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isItalic}
                      onChange={(e) => setIsItalic(e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm italic">Italic</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <Label>Text Alignment</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={alignment === "left" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAlignment("left")}
                    >
                      Left
                    </Button>
                    <Button
                      variant={alignment === "center" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAlignment("center")}
                    >
                      Center
                    </Button>
                    <Button
                      variant={alignment === "right" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAlignment("right")}
                    >
                      Right
                    </Button>
                  </div>
                </div>

                <Button onClick={addTextElement} className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Text to Document
                </Button>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Add Images
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="imageUpload">Select Images (Multiple Supported)</Label>
                  <Input
                    id="imageUpload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="cursor-pointer"
                  />
                  <p className="text-xs text-muted-foreground">
                    Upload JPG, PNG, GIF images. You can select multiple files at once.
                  </p>
                </div>
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Page Settings
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="documentTitle">Document Title</Label>
                  <Input
                    id="documentTitle"
                    type="text"
                    placeholder="My Professional Document"
                    value={documentTitle}
                    onChange={(e) => setDocumentTitle(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pageSize">Page Size</Label>
                    <select
                      id="pageSize"
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value as "a4" | "letter")}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    >
                      <option value="a4">A4 (210 x 297 mm)</option>
                      <option value="letter">Letter (215.9 x 279.4 mm)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="orientation">Orientation</Label>
                    <select
                      id="orientation"
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Extras Tab */}
            <TabsContent value="extras" className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold">Header & Footer</h3>

                <div className="space-y-2">
                  <Label htmlFor="headerText">Header Text (Optional)</Label>
                  <Input
                    id="headerText"
                    type="text"
                    placeholder="Document Header"
                    value={headerText}
                    onChange={(e) => setHeaderText(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="footerText">Footer Text (Optional)</Label>
                  <Input
                    id="footerText"
                    type="text"
                    placeholder="© 2025 Your Company"
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addPageNumbers}
                    onChange={(e) => setAddPageNumbers(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Add Page Numbers</span>
                </label>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h3 className="font-semibold">Watermark (Optional)</h3>

                <div className="space-y-2">
                  <Label htmlFor="watermarkText">Watermark Text</Label>
                  <Input
                    id="watermarkText"
                    type="text"
                    placeholder="CONFIDENTIAL"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    This will appear as a diagonal watermark across the page
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Right Panel - Preview */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Document Preview</h3>
              {elements.length > 0 && (
                <Button onClick={generatePDF} size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Generate PDF
                </Button>
              )}
            </div>

            {elements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg min-h-[400px]">
                <FilePlus className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-sm">No content added yet</p>
                <p className="text-xs mt-1">Add text or images to build your PDF</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {elements.map((element, index) => (
                  <div
                    key={element.id}
                    className="p-3 rounded-lg bg-muted/50 border border-border hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono text-muted-foreground">
                            #{index + 1}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                            {element.type === "text" ? "Text" : "Image"}
                          </span>
                          {element.type === "text" && (
                            <>
                              <span className="text-xs text-muted-foreground">
                                {element.fontSize}pt
                              </span>
                              {element.isBold && <span className="text-xs font-bold">B</span>}
                              {element.isItalic && <span className="text-xs italic">I</span>}
                            </>
                          )}
                        </div>
                        {element.type === "text" ? (
                          <p
                            className="text-sm break-words"
                            style={{
                              color: element.color,
                              fontWeight: element.isBold ? "bold" : "normal",
                              fontStyle: element.isItalic ? "italic" : "normal",
                              textAlign: element.alignment,
                            }}
                          >
                            {element.content}
                          </p>
                        ) : (
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground truncate">
                              {element.name}
                            </p>
                            <img
                              src={element.imageData}
                              alt={element.name}
                              className="max-w-[200px] max-h-[150px] rounded border object-contain"
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveElementUp(index)}
                          disabled={index === 0}
                          className="h-6 w-6 p-0"
                        >
                          ↑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveElementDown(index)}
                          disabled={index === elements.length - 1}
                          className="h-6 w-6 p-0"
                        >
                          ↓
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeElement(element.id)}
                          className="text-destructive hover:text-destructive h-6 w-6 p-0"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {elements.length > 0 && (
              <div className="pt-4 border-t">
                <div className="text-xs text-muted-foreground space-y-1">
                  <p>• Total elements: {elements.length}</p>
                  <p>• Page: {pageSize.toUpperCase()} ({orientation})</p>
                  {headerText && <p>• Header: Yes</p>}
                  {footerText && <p>• Footer: Yes</p>}
                  {addPageNumbers && <p>• Page numbers: Yes</p>}
                  {watermarkText && <p>• Watermark: "{watermarkText}"</p>}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
