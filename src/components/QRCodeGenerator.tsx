import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, QrCode } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type QRType = "url" | "text" | "email" | "phone" | "wifi";

export default function QRCodeGenerator() {
  const [qrType, setQrType] = useState<QRType>("url");
  const [qrValue, setQrValue] = useState("");
  const [qrSize, setQrSize] = useState(256);
  const [qrColor, setQrColor] = useState("#000000");
  const [qrBgColor, setQrBgColor] = useState("#ffffff");

  // Type-specific fields
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [email, setEmail] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [phone, setPhone] = useState("");
  const [wifiSSID, setWifiSSID] = useState("");
  const [wifiPassword, setWifiPassword] = useState("");
  const [wifiEncryption, setWifiEncryption] = useState("WPA");

  const { toast } = useToast();

  const generateQRValue = (): string => {
    switch (qrType) {
      case "url":
        return url;
      case "text":
        return text;
      case "email":
        return `mailto:${email}${
          emailSubject ? `?subject=${encodeURIComponent(emailSubject)}` : ""
        }`;
      case "phone":
        return `tel:${phone}`;
      case "wifi":
        return `WIFI:T:${wifiEncryption};S:${wifiSSID};P:${wifiPassword};;`;
      default:
        return "";
    }
  };

  const downloadQRCode = (format: "png" | "svg") => {
    const value = generateQRValue();
    if (!value) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (format === "png") {
      const canvas = document.createElement("canvas");
      const svg = document.getElementById("qr-code-svg") as any;
      const svgData = new XMLSerializer().serializeToString(svg);
      const img = new Image();

      img.onload = () => {
        canvas.width = qrSize;
        canvas.height = qrSize;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = qrBgColor;
          ctx.fillRect(0, 0, qrSize, qrSize);
          ctx.drawImage(img, 0, 0);

          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `qrcode-${qrType}.png`;
              link.click();
              URL.revokeObjectURL(url);

              toast({
                title: "Success!",
                description: "QR code downloaded as PNG",
              });
            }
          });
        }
      };

      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    } else {
      // SVG download
      const svg = document.getElementById("qr-code-svg");
      if (!svg) return;

      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `qrcode-${qrType}.svg`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: "QR code downloaded as SVG",
      });
    }
  };

  const currentValue = generateQRValue();

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold gradient-text">QR Code Generator</h2>
        <p className="text-muted-foreground">
          Create custom QR codes for any purpose
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card className="p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>QR Code Type</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={qrType === "url" ? "default" : "outline"}
                  onClick={() => setQrType("url")}
                  size="sm"
                >
                  URL
                </Button>
                <Button
                  variant={qrType === "text" ? "default" : "outline"}
                  onClick={() => setQrType("text")}
                  size="sm"
                >
                  Text
                </Button>
                <Button
                  variant={qrType === "email" ? "default" : "outline"}
                  onClick={() => setQrType("email")}
                  size="sm"
                >
                  Email
                </Button>
                <Button
                  variant={qrType === "phone" ? "default" : "outline"}
                  onClick={() => setQrType("phone")}
                  size="sm"
                >
                  Phone
                </Button>
                <Button
                  variant={qrType === "wifi" ? "default" : "outline"}
                  onClick={() => setQrType("wifi")}
                  size="sm"
                  className="col-span-2"
                >
                  WiFi
                </Button>
              </div>
            </div>

            {/* Type-specific inputs */}
            <div className="space-y-4">
              {qrType === "url" && (
                <div className="space-y-2">
                  <Label htmlFor="url">Website URL</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              )}

              {qrType === "text" && (
                <div className="space-y-2">
                  <Label htmlFor="text">Text Content</Label>
                  <Input
                    id="text"
                    type="text"
                    placeholder="Enter any text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
              )}

              {qrType === "email" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="example@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject (Optional)</Label>
                    <Input
                      id="subject"
                      type="text"
                      placeholder="Email subject"
                      value={emailSubject}
                      onChange={(e) => setEmailSubject(e.target.value)}
                    />
                  </div>
                </>
              )}

              {qrType === "phone" && (
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              )}

              {qrType === "wifi" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="ssid">Network Name (SSID)</Label>
                    <Input
                      id="ssid"
                      type="text"
                      placeholder="MyWiFiNetwork"
                      value={wifiSSID}
                      onChange={(e) => setWifiSSID(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="text"
                      placeholder="WiFi password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="encryption">Encryption</Label>
                    <select
                      id="encryption"
                      value={wifiEncryption}
                      onChange={(e) => setWifiEncryption(e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background"
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">None</option>
                    </select>
                  </div>
                </>
              )}
            </div>

            {/* Customization */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="font-semibold">Customization</h3>

              <div className="space-y-2">
                <Label htmlFor="size">Size: {qrSize}px</Label>
                <input
                  id="size"
                  type="range"
                  min="128"
                  max="512"
                  step="32"
                  value={qrSize}
                  onChange={(e) => setQrSize(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="color">QR Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="color"
                      type="color"
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      type="text"
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bgcolor">Background</Label>
                  <div className="flex gap-2">
                    <Input
                      id="bgcolor"
                      type="color"
                      value={qrBgColor}
                      onChange={(e) => setQrBgColor(e.target.value)}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      type="text"
                      value={qrBgColor}
                      onChange={(e) => setQrBgColor(e.target.value)}
                      className="flex-1 font-mono text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Preview Section */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="font-semibold mb-4">Preview</h3>

              {currentValue ? (
                <div className="inline-block p-4 bg-white rounded-lg">
                  <QRCodeSVG
                    id="qr-code-svg"
                    value={currentValue}
                    size={qrSize}
                    fgColor={qrColor}
                    bgColor={qrBgColor}
                    level="H"
                    includeMargin={true}
                  />
                </div>
              ) : (
                <div
                  className="flex items-center justify-center rounded-lg border-2 border-dashed border-muted"
                  style={{ width: qrSize, height: qrSize, margin: "0 auto" }}
                >
                  <div className="text-center text-muted-foreground">
                    <QrCode className="w-16 h-16 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">Fill in details to generate</p>
                  </div>
                </div>
              )}
            </div>

            {currentValue && (
              <div className="space-y-2">
                <Label>Download</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={() => downloadQRCode("png")}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    PNG
                  </Button>
                  <Button
                    onClick={() => downloadQRCode("svg")}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    SVG
                  </Button>
                </div>
              </div>
            )}

            {currentValue && (
              <div className="p-3 rounded-lg bg-muted/50 text-xs font-mono break-all">
                <p className="text-muted-foreground mb-1">Generated Value:</p>
                <p>{currentValue}</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
