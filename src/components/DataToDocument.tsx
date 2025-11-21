import { useState } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText, Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type DataFormat = "csv" | "json" | "xml";

export default function DataToDocument() {
  const [dataFormat, setDataFormat] = useState<DataFormat>("csv");
  const [dataContent, setDataContent] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setDataContent(content);

      // Auto-detect format
      if (file.name.endsWith(".json")) {
        setDataFormat("json");
      } else if (file.name.endsWith(".xml")) {
        setDataFormat("xml");
      } else if (file.name.endsWith(".csv")) {
        setDataFormat("csv");
      }

      toast({
        title: "File Loaded",
        description: file.name,
      });
    };

    reader.readAsText(file);
    e.target.value = "";
  };

  const parseCSV = (csv: string): string[][] => {
    return csv
      .split("\n")
      .map((row) => row.split(",").map((cell) => cell.trim()));
  };

  const parseJSON = (json: string): string => {
    try {
      const data = JSON.parse(json);
      return JSON.stringify(data, null, 2);
    } catch {
      return json;
    }
  };

  const convertToPDF = async () => {
    if (!dataContent.trim()) {
      toast({
        title: "No Data",
        description: "Please enter or upload data",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Courier);
      let page = pdfDoc.addPage([595, 842]); // A4 size

      const fontSize = 10;
      const lineHeight = 14;
      const margin = 50;
      const maxWidth = 495;
      let yPosition = 792; // Start from top

      const addText = (text: string) => {
        if (yPosition < margin + lineHeight) {
          page = pdfDoc.addPage([595, 842]);
          yPosition = 792;
        }

        page.drawText(text, {
          x: margin,
          y: yPosition,
          size: fontSize,
          font: font,
          color: rgb(0, 0, 0),
          maxWidth: maxWidth,
        });

        yPosition -= lineHeight;
      };

      // Add title
      page.drawText(`${dataFormat.toUpperCase()} Data Document`, {
        x: margin,
        y: yPosition,
        size: 16,
        font: font,
        color: rgb(0, 0, 0.5),
      });
      yPosition -= 30;

      // Process data based on format
      if (dataFormat === "csv") {
        const rows = parseCSV(dataContent);
        rows.forEach((row, index) => {
          const rowText = row.join(" | ");
          addText(rowText);

          if (index === 0) {
            // Add separator after header
            addText("-".repeat(60));
          }
        });
      } else if (dataFormat === "json") {
        const formatted = parseJSON(dataContent);
        formatted.split("\n").forEach((line) => {
          addText(line);
        });
      } else if (dataFormat === "xml") {
        dataContent.split("\n").forEach((line) => {
          addText(line.trim());
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `data-${dataFormat}-${Date.now()}.pdf`;
      link.click();

      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: `${dataFormat.toUpperCase()} converted to PDF`,
      });
    } catch (error) {
      console.error("Error converting to PDF:", error);
      toast({
        title: "Conversion Failed",
        description: "Failed to convert data to PDF",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const generateSampleData = () => {
    const samples = {
      csv: `Name,Email,Age,City
John Doe,john@example.com,30,New York
Jane Smith,jane@example.com,25,Los Angeles
Bob Johnson,bob@example.com,35,Chicago`,
      json: `{
  "users": [
    {
      "name": "John Doe",
      "email": "john@example.com",
      "age": 30,
      "city": "New York"
    },
    {
      "name": "Jane Smith",
      "email": "jane@example.com",
      "age": 25,
      "city": "Los Angeles"
    }
  ]
}`,
      xml: `<?xml version="1.0" encoding="UTF-8"?>
<users>
  <user>
    <name>John Doe</name>
    <email>john@example.com</email>
    <age>30</age>
    <city>New York</city>
  </user>
  <user>
    <name>Jane Smith</name>
    <email>jane@example.com</email>
    <age>25</age>
    <city>Los Angeles</city>
  </user>
</users>`,
    };

    setDataContent(samples[dataFormat]);
    toast({
      title: "Sample Data Loaded",
      description: `${dataFormat.toUpperCase()} sample added`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">
          Data to Document Converter
        </h2>
        <p className="text-muted-foreground">
          Convert CSV, JSON, and XML data to PDF documents
        </p>
      </div>

      <Card className="p-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label>Data Format</Label>
            <div className="flex gap-2">
              <Button
                variant={dataFormat === "csv" ? "default" : "outline"}
                onClick={() => setDataFormat("csv")}
                className="flex-1"
              >
                CSV
              </Button>
              <Button
                variant={dataFormat === "json" ? "default" : "outline"}
                onClick={() => setDataFormat("json")}
                className="flex-1"
              >
                JSON
              </Button>
              <Button
                variant={dataFormat === "xml" ? "default" : "outline"}
                onClick={() => setDataFormat("xml")}
                className="flex-1"
              >
                XML
              </Button>
            </div>
          </div>

          <div className="border-2 border-dashed border-primary/20 hover:border-primary/40 transition-colors rounded-lg p-6">
            <label
              htmlFor="data-file-upload"
              className="flex flex-col items-center justify-center cursor-pointer space-y-3"
            >
              <Upload className="w-12 h-12 text-primary" />
              <div className="text-center">
                <p className="font-semibold">Upload Data File</p>
                <p className="text-sm text-muted-foreground">
                  .csv, .json, or .xml files
                </p>
              </div>
              <input
                id="data-file-upload"
                type="file"
                accept=".csv,.json,.xml"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="data-content">
                {dataFormat.toUpperCase()} Data
              </Label>
              <Button size="sm" variant="outline" onClick={generateSampleData}>
                Load Sample
              </Button>
            </div>
            <Textarea
              id="data-content"
              placeholder={`Paste your ${dataFormat.toUpperCase()} data here...`}
              value={dataContent}
              onChange={(e) => setDataContent(e.target.value)}
              className="font-mono text-sm min-h-[300px]"
            />
            <p className="text-xs text-muted-foreground">
              {dataContent.split("\n").length} lines • {dataContent.length}{" "}
              characters
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={convertToPDF}
              disabled={isProcessing || !dataContent.trim()}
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
              onClick={() => setDataContent("")}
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
        <h3 className="font-semibold mb-3">Format Examples:</h3>
        <div className="space-y-2 text-sm">
          <div>
            <strong>CSV:</strong> Comma-separated values with header row
          </div>
          <div>
            <strong>JSON:</strong> Structured data with objects and arrays
          </div>
          <div>
            <strong>XML:</strong> Tagged markup language format
          </div>
        </div>
      </Card>
    </div>
  );
}
