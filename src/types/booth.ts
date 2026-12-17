export type WorkspaceView = 'capture' | 'customize' | 'gallery';

export type FilterId =
  | 'natural'
  | 'kodak-gold'
  | 'fuji-pastel'
  | 'noir-400'
  | 'soft-peach'
  | 'flash-y2k'
  | 'warm-sepia'
  | 'cinestill';

export interface AestheticFilter {
  id: FilterId;
  name: string;
  subtitle: string;
  cssFilter: string;
  tintColor: string;
  tintBlend: GlobalCompositeOperation;
  tintOpacity: number;
  defaultGrain: number;
  defaultVignette: boolean;
}

export type FrameLayoutId = 'strip-4' | 'grid-4' | 'strip-3' | 'single-polaroid';

export interface FrameLayout {
  id: FrameLayoutId;
  name: string;
  shots: number;
}

export type FramePatternId = 'solid' | 'border' | 'checker' | 'dots' | 'grid' | 'film';

export type PhotoCornerStyle = 'sharp' | 'rounded' | 'pill';

export type StickerPackId = 'none' | 'stars' | 'hearts' | 'analog';

export interface FrameTheme {
  id: string;
  name: string;
  subtitle: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  pattern: FramePatternId;
  cornerStyle: PhotoCornerStyle;
  stickerPack: StickerPackId;
  previewBorder: string;
}

export interface UploadedFrame {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

export interface CustomFrameConfig {
  themeId: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  pattern: FramePatternId;
  cornerStyle: PhotoCornerStyle;
  caption: string;
  showDate: boolean;
  stickerPack: StickerPackId;
  uploadedFrameId: string | null;
  uploadedFrameUrl: string | null;
  showTextOnUploaded: boolean;
}

export interface SavedStrip {
  id: string;
  dataUrl: string;
  createdAt: string;
  layoutName: string;
  filterName: string;
  caption: string;
}

export interface VideoDeviceItem {
  deviceId: string;
  label: string;
  isExternal: boolean;
}

export interface FileHandleLike {
  kind: 'file' | 'directory';
  name: string;
  getFile: () => Promise<File>;
}

export interface DirectoryHandleLike {
  kind: 'directory';
  name: string;
  values: () => AsyncIterable<FileHandleLike>;
}
