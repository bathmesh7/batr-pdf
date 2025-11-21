import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Particles from "@/components/Particles";
import MagicBento from "@/components/MagicBento";
import { 
  FileText, 
  ArrowRight, 
  BookOpen, 
  Eye,
  FileType,
  Minimize2,
  Merge,
  Scissors,
  Archive,
  ArchiveX,
  QrCode,
  ImageIcon,
  ImageDown,
  Database,
  FileCog,
  FileSearch,
  FilePlus
} from "lucide-react";
import "./Manual.css";

const Manual = () => {
  const [activeSection, setActiveSection] = useState<
    "hero" | "features" | "instructions"
  >("hero");
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/tools");
  };

  const modules = [
    {
      name: "PDF Maker",
      description:
        "Create new PDF documents from scratch with text, images, and custom layouts.",
      icon: FilePlus,
      emoji: "📄",
      color: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
    },
    {
      name: "PDF Reader",
      description:
        "Upload any PDF file and view it page by page with zoom controls and navigation.",
      icon: Eye,
      emoji: "👁️",
      color: "linear-gradient(135deg, #6366f1, #4f46e5)",
    },
    {
      name: "PDF to Word",
      description:
        "Upload a PDF and convert it to an editable Word document (.docx format).",
      icon: FileType,
      emoji: "📝",
      color: "linear-gradient(135deg, #3b82f6, #2563eb)",
    },
    {
      name: "PDF Compressor",
      description:
        "Reduce PDF file size while maintaining quality. Choose compression level.",
      icon: Minimize2,
      emoji: "🗜️",
      color: "linear-gradient(135deg, #0ea5e9, #0284c7)",
    },
    {
      name: "PDF Merger",
      description:
        "Upload multiple PDFs and combine them into a single document.",
      icon: Merge,
      emoji: "🔗",
      color: "linear-gradient(135deg, #06b6d4, #0891b2)",
    },
    {
      name: "PDF Splitter",
      description:
        "Split PDFs by page ranges or extract individual pages into separate files.",
      icon: Scissors,
      emoji: "✂️",
      color: "linear-gradient(135deg, #14b8a6, #0d9488)",
    },
    {
      name: "ZIP Creator",
      description: "Select multiple files and create a compressed ZIP archive.",
      icon: Archive,
      emoji: "📦",
      color: "linear-gradient(135deg, #10b981, #059669)",
    },
    {
      name: "ZIP Extractor",
      description:
        "Upload a ZIP file to extract and download all contents in folder structure.",
      icon: ArchiveX,
      emoji: "📂",
      color: "linear-gradient(135deg, #84cc16, #65a30d)",
    },
    {
      name: "QR Code Generator",
      description:
        "Create QR codes for URLs, text, email, phone numbers, or WiFi credentials.",
      icon: QrCode,
      emoji: "📱",
      color: "linear-gradient(135deg, #eab308, #ca8a04)",
    },
    {
      name: "Image to PDF",
      description:
        "Convert JPG, PNG images to PDF format. Multiple images create multi-page PDFs.",
      icon: ImageIcon,
      emoji: "🖼️",
      color: "linear-gradient(135deg, #f59e0b, #d97706)",
    },
    {
      name: "Image Compressor",
      description: "Reduce image file sizes while maintaining quality.",
      icon: ImageDown,
      emoji: "🎨",
      color: "linear-gradient(135deg, #f97316, #ea580c)",
    },
    {
      name: "Data to Document",
      description:
        "Convert CSV, JSON, or XML data files into formatted PDF documents.",
      icon: Database,
      emoji: "📊",
      color: "linear-gradient(135deg, #ef4444, #dc2626)",
    },
    {
      name: "PDF Text Extractor",
      description:
        "Extract all text content from PDF files for copying or saving.",
      icon: FileSearch,
      emoji: "🔍",
      color: "linear-gradient(135deg, #d946ef, #c026d3)",
    },
  ];

  return (
    <div className="manual-page">
      {activeSection === "hero" && (
        <div className="hero-section">
          <div className="particles-background">
            <Particles
              particleColors={["#8B5CF6", "#6366F1", "#3B82F6"]}
              particleCount={150}
              particleSpread={10}
              speed={0.05}
              particleBaseSize={80}
              moveParticlesOnHover={true}
              alphaParticles={true}
              disableRotation={false}
            />
          </div>

          <div className="hero-content">
            <h1 className="hero-title">PDF Toolkit Pro</h1>
            <p className="hero-subtitle">
              Your complete solution for PDF processing, file compression, and
              document conversion
            </p>

            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">13+</div>
                <div className="stat-label">Powerful Tools</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">100%</div>
                <div className="stat-label">Free & Secure</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">∞</div>
                <div className="stat-label">No Limits</div>
              </div>
            </div>

            <div className="hero-actions">
              <Button
                size="lg"
                className="get-started-btn"
                onClick={handleGetStarted}
              >
                <FileText className="w-5 h-5 mr-2" />
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="learn-more-btn"
                onClick={() => setActiveSection("instructions")}
              >
                <BookOpen className="w-5 h-5 mr-2" />
                Learn More
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeSection === "features" && (
        <div className="features-section">
          <div className="features-header">
            <Button
              variant="ghost"
              onClick={() => setActiveSection("hero")}
              className="back-btn"
            >
              ← Back
            </Button>
            <h2 className="features-title">Our Features</h2>
            <p className="features-subtitle">
              Explore all the powerful tools at your disposal
            </p>
          </div>

          <div className="magic-bento-wrapper">
            <MagicBento
              textAutoHide={true}
              enableStars={true}
              enableSpotlight={true}
              enableBorderGlow={true}
              enableTilt={true}
              enableMagnetism={true}
              clickEffect={true}
              spotlightRadius={300}
              particleCount={12}
              glowColor="139, 92, 246"
            />
          </div>

          <div className="features-footer">
            <Button
              size="lg"
              onClick={handleGetStarted}
              className="start-using-btn"
            >
              Start Using Tools
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {activeSection === "instructions" && (
        <div className="instructions-section">
          <div className="instructions-header">
            <Button
              variant="ghost"
              onClick={() => setActiveSection("hero")}
              className="back-btn"
            >
              ← Back
            </Button>
            <h2 className="instructions-title">How to Use Our Tools</h2>
            <p className="instructions-subtitle">
              Complete guide for all modules
            </p>
          </div>

          <div className="modules-grid">
            {modules.map((module, index) => (
              <Card key={index} className="module-card">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="module-icon" style={{ background: module.color }}>
                      <span className="module-emoji">{module.emoji}</span>
                      <module.icon className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                      <h3 className="module-name">{module.name}</h3>
                      <p className="module-description">{module.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="instructions-footer">
            <Button size="lg" onClick={handleGetStarted} className="ready-btn">
              I'm Ready to Start
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Manual;
