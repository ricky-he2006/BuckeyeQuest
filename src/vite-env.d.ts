/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_STUDENT_ORIGIN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
