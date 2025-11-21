import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, RefreshCw, Home, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SimpleBrowser = () => {
  const [url, setUrl] = useState("https://www.google.com");
  const [currentUrl, setCurrentUrl] = useState("https://www.google.com");
  const [history, setHistory] = useState<string[]>(["https://www.google.com"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const { toast } = useToast();

  const handleNavigate = () => {
    let finalUrl = url;

    // Add https:// if no protocol is specified
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      finalUrl = "https://" + url;
    }

    // Validate URL
    try {
      new URL(finalUrl);
      setCurrentUrl(finalUrl);
      const newHistory = [...history.slice(0, historyIndex + 1), finalUrl];
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
    } catch (error) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setCurrentUrl(history[newIndex]);
      setUrl(history[newIndex]);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setCurrentUrl(history[newIndex]);
      setUrl(history[newIndex]);
    }
  };

  const handleRefresh = () => {
    const iframe = document.getElementById(
      "browser-iframe"
    ) as HTMLIFrameElement;
    if (iframe) {
      const tempUrl = iframe.src;
      iframe.src = tempUrl;
    }
  };

  const handleHome = () => {
    const homeUrl = "https://www.google.com";
    setUrl(homeUrl);
    setCurrentUrl(homeUrl);
    const newHistory = [...history.slice(0, historyIndex + 1), homeUrl];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleNavigate();
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold gradient-text flex items-center gap-2">
            <Search className="w-6 h-6" />
            Simple Browser
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Browser Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleBack}
              disabled={historyIndex === 0}
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleForward}
              disabled={historyIndex === history.length - 1}
              title="Go Forward"
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={handleHome}
              title="Home"
            >
              <Home className="w-4 h-4" />
            </Button>
            <div className="flex-1 flex gap-2">
              <Input
                type="text"
                placeholder="Enter URL (e.g., google.com or https://example.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleNavigate}>Go</Button>
            </div>
          </div>

          {/* Browser Viewport */}
          <div className="border-2 border-border rounded-lg overflow-hidden bg-white">
            <iframe
              id="browser-iframe"
              src={currentUrl}
              className="w-full h-[600px]"
              title="Simple Browser"
              sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            />
          </div>

          {/* Info */}
          <div className="text-sm text-muted-foreground">
            <p>
              <strong>Note:</strong> Some websites may not load due to security
              restrictions (CORS policy). This is a limitation of embedded
              browsers.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleBrowser;
