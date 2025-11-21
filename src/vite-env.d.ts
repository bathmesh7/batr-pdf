/// <reference types="vite/client" />
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />

// Explicitly declare DOM types that TypeScript might not infer
interface FileReaderType extends EventTarget {
  result: string | ArrayBuffer | null;
  readAsDataURL(blob: Blob): void;
  readAsText(blob: Blob): void;
  readAsArrayBuffer(blob: Blob): void;
}

declare const FileReader: {
  prototype: FileReaderType;
  new (): FileReaderType;
  readonly EMPTY: 0;
  readonly LOADING: 1;
  readonly DONE: 2;
};

declare const Image: {
  prototype: HTMLImageElement;
  new (): HTMLImageElement;
};

declare const document: Document;

declare interface ProgressEvent<T = EventTarget> extends Event {
  readonly lengthComputable: boolean;
  readonly loaded: number;
  readonly total: number;
  readonly target: T | null;
}
