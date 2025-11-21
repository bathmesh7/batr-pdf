/// <reference lib="dom" />
/// <reference lib="dom.iterable" />

// Global type augmentations for better TypeScript support
declare global {
  interface Window {
    FileReader: typeof FileReader;
    Image: typeof HTMLImageElement;
  }
}

export {};
