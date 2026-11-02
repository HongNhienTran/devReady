/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module 'lenis' {
  export default class Lenis {
    progress: number;
    scroll: number;
    limit: number;
    constructor(options?: any);
    raf(time: number): void;
    destroy(): void;
    scrollTo(target: any, options?: any): void;
    on(event: string, callback: (...args: any[]) => void): void;
    off(event: string, callback: (...args: any[]) => void): void;
  }
}
