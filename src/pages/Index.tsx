import { useState, useRef, useEffect } from "react";
import {
  FileText,
  Minimize2,
  Archive,
  FileType,
  Eye,
  Merge,
  Scissors,
  QrCode,
  Image as ImageIcon,
  ImageDown,
  ArchiveX,
  Database,
  FileCog,
  FileSearch,
  FilePlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PDFReader } from "@/components/PDFReader";
import PDFMaker from "@/components/PDFMaker";
import { PDFToWord } from "@/components/PDFToWord";
import { PDFCompressor } from "@/components/PDFCompressor";
import { ZipCreator } from "@/components/ZipCreator";
import PDFMerger from "@/components/PDFMerger";
import PDFSplitter from "@/components/PDFSplitter";
import QRCodeGenerator from "@/components/QRCodeGenerator";
import ImageToPDF from "@/components/ImageToPDF";
import ImageCompressor from "@/components/ImageCompressor";
import ZipExtractor from "@/components/ZipExtractor";
import DataToDocument from "@/components/DataToDocument";
import PDFTextExtractor from "@/components/PDFTextExtractor";
import { gsap } from "gsap";
import "./Index.css";

type Tool =
  | "home"
  | "pdfmaker"
  | "reader"
  | "converter"
  | "compressor"
  | "zip"
  | "merger"
  | "splitter"
  | "qrcode"
  | "imagetopdf"
  | "imagecompressor"
  | "zipextractor"
  | "datatodoc"
  | "textextractor";

const Index = () => {
  const [activeTool, setActiveTool] = useState<Tool>("home");
  const gridRef = useRef<HTMLDivElement>(null);

  // Spotlight effect
  useEffect(() => {
    if (activeTool !== "home" || !gridRef.current) return;

    const spotlight = document.createElement("div");
    spotlight.className = "global-spotlight";
    document.body.appendChild(spotlight);

    const handleMouseMove = (e: MouseEvent) => {
      if (!gridRef.current) return;

      const rect = gridRef.current.getBoundingClientRect();
      const mouseInside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      const cards = gridRef.current.querySelectorAll(".bento-card");

      if (!mouseInside) {
        gsap.to(spotlight, {
          opacity: 0,
          duration: 0.3,
          ease: "power2.out",
        });
        cards.forEach((card) => {
          (card as HTMLElement).style.setProperty("--glow-intensity", "0");
        });
        return;
      }

      let minDistance = Infinity;

      cards.forEach((card) => {
        const cardElement = card as HTMLElement;
        const cardRect = cardElement.getBoundingClientRect();
        const centerX = cardRect.left + cardRect.width / 2;
        const centerY = cardRect.top + cardRect.height / 2;
        const distance =
          Math.hypot(e.clientX - centerX, e.clientY - centerY) -
          Math.max(cardRect.width, cardRect.height) / 2;
        const effectiveDistance = Math.max(0, distance);

        minDistance = Math.min(minDistance, effectiveDistance);

        const proximity = 150;
        const fadeDistance = 225;
        let glowIntensity = 0;

        if (effectiveDistance <= proximity) {
          glowIntensity = 1;
        } else if (effectiveDistance <= fadeDistance) {
          glowIntensity =
            (fadeDistance - effectiveDistance) / (fadeDistance - proximity);
        }

        const relativeX = ((e.clientX - cardRect.left) / cardRect.width) * 100;
        const relativeY = ((e.clientY - cardRect.top) / cardRect.height) * 100;

        cardElement.style.setProperty("--glow-x", `${relativeX}%`);
        cardElement.style.setProperty("--glow-y", `${relativeY}%`);
        cardElement.style.setProperty("--glow-intensity", glowIntensity.toString());
      });

      gsap.to(spotlight, {
        left: e.clientX,
        top: e.clientY,
        duration: 0.1,
        ease: "power2.out",
      });

      const proximity = 150;
      const fadeDistance = 225;
      const targetOpacity =
        minDistance <= proximity
          ? 0.8
          : minDistance <= fadeDistance
          ? ((fadeDistance - minDistance) / (fadeDistance - proximity)) * 0.8
          : 0;

      gsap.to(spotlight, {
        opacity: targetOpacity,
        duration: targetOpacity > 0 ? 0.2 : 0.5,
        ease: "power2.out",
      });
    };

    document.addEventListener("mousemove", handleMouseMove);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      spotlight.parentNode?.removeChild(spotlight);
    };
  }, [activeTool]);

  const tools = [
    {
      id: "pdfmaker" as Tool,
      name: "PDF Maker",
      description: "Create new PDF documents from scratch",
      icon: FilePlus,
      emoji: "📄",
      color: "bg-gradient-to-br from-purple-600 to-purple-900",
    },
    {
      id: "reader" as Tool,
      name: "PDF Reader",
      description: "View and navigate through PDF documents",
      icon: Eye,
      emoji: "👁️",
      color: "bg-gradient-to-br from-indigo-600 to-indigo-900",
    },
    {
      id: "converter" as Tool,
      name: "PDF to Word",
      description: "Convert PDF files to editable Word documents",
      icon: FileType,
      emoji: "📝",
      color: "bg-gradient-to-br from-blue-600 to-blue-900",
    },
    {
      id: "compressor" as Tool,
      name: "PDF Compressor",
      description: "Reduce PDF file size while maintaining quality",
      icon: Minimize2,
      emoji: "🗜️",
      color: "bg-gradient-to-br from-cyan-600 to-cyan-900",
    },
    {
      id: "zip" as Tool,
      name: "ZIP Creator",
      description: "Create compressed archives from multiple files",
      icon: Archive,
      emoji: "📦",
      color: "bg-gradient-to-br from-teal-600 to-teal-900",
    },
    {
      id: "merger" as Tool,
      name: "PDF Merger",
      description: "Combine multiple PDF files into one document",
      icon: Merge,
      emoji: "🔗",
      color: "bg-gradient-to-br from-emerald-600 to-emerald-900",
    },
    {
      id: "splitter" as Tool,
      name: "PDF Splitter",
      description: "Split PDF into multiple files by pages",
      icon: Scissors,
      emoji: "✂️",
      color: "bg-gradient-to-br from-green-600 to-green-900",
    },
    {
      id: "qrcode" as Tool,
      name: "QR Code Generator",
      description: "Create custom QR codes for any purpose",
      icon: QrCode,
      emoji: "📱",
      color: "bg-gradient-to-br from-lime-600 to-lime-900",
    },
    {
      id: "imagetopdf" as Tool,
      name: "Image to PDF",
      description: "Convert images (JPG, PNG) to PDF format",
      icon: ImageIcon,
      emoji: "🖼️",
      color: "bg-gradient-to-br from-yellow-600 to-yellow-900",
    },
    {
      id: "imagecompressor" as Tool,
      name: "Image Compressor",
      description: "Reduce image file size while keeping quality",
      icon: ImageDown,
      emoji: "🎨",
      color: "bg-gradient-to-br from-amber-600 to-amber-900",
    },
    {
      id: "zipextractor" as Tool,
      name: "ZIP Extractor",
      description: "Extract files from ZIP archives",
      icon: ArchiveX,
      emoji: "📂",
      color: "bg-gradient-to-br from-orange-600 to-orange-900",
    },
    {
      id: "datatodoc" as Tool,
      name: "Data to Document",
      description: "Convert CSV, JSON, XML to PDF documents",
      icon: Database,
      emoji: "📊",
      color: "bg-gradient-to-br from-red-600 to-red-900",
    },
    {
      id: "textextractor" as Tool,
      name: "PDF Text Extractor",
      description: "Extract text content from PDF files",
      icon: FileSearch,
      emoji: "🔍",
      color: "bg-gradient-to-br from-pink-600 to-pink-900",
    },
  ];

  const renderActiveTool = () => {
    switch (activeTool) {
      case "pdfmaker":
        return <PDFMaker />;
      case "reader":
        return <PDFReader />;
      case "converter":
        return <PDFToWord />;
      case "compressor":
        return <PDFCompressor />;
      case "zip":
        return <ZipCreator />;
      case "merger":
        return <PDFMerger />;
      case "splitter":
        return <PDFSplitter />;
      case "qrcode":
        return <QRCodeGenerator />;
      case "imagetopdf":
        return <ImageToPDF />;
      case "imagecompressor":
        return <ImageCompressor />;
      case "zipextractor":
        return <ZipExtractor />;
      case "datatodoc":
        return <DataToDocument />;
      case "textextractor":
        return <PDFTextExtractor />;
      default:
        return (
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-5xl font-bold gradient-text mb-4">
                PDF Toolkit Pro
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Your complete solution for PDF processing and file management
              </p>
              <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                <FileText className="w-4 h-4" />
                <span>Professional • Secure • Fast • {tools.length} Tools</span>
              </div>
            </div>

            <div className="bento-grid" ref={gridRef}>
              {tools.map((tool) => (
                <div
                  key={tool.id}
                  className="bento-card"
                  onClick={() => setActiveTool(tool.id)}
                >
                  <div className="bento-card__header">
                    <div className="bento-card__label">{tool.name.split(' ')[0]}</div>
                    <div className="bento-card__emoji">{tool.emoji}</div>
                  </div>
                  <div className="bento-card__content">
                    <h2 className="bento-card__title">{tool.name}</h2>
                    <p className="bento-card__description">
                      {tool.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <div className="inline-flex items-center space-x-6 p-6 bg-card/50 backdrop-blur-sm rounded-xl border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">100%</div>
                  <div className="text-sm text-muted-foreground">Secure</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">Fast</div>
                  <div className="text-sm text-muted-foreground">
                    Processing
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">Free</div>
                  <div className="text-sm text-muted-foreground">to Use</div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen">
      {activeTool !== "home" && (
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Button onClick={() => setActiveTool("home")} variant="outline">
                ← Back to Tools
              </Button>
              <h2 className="font-semibold">
                {tools.find((t) => t.id === activeTool)?.name}
              </h2>
              <div className="w-24" /> {/* Spacer for centering */}
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">{renderActiveTool()}</div>
    </div>
  );
};

export default Index;
