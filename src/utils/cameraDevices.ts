import { DirectoryHandleLike, VideoDeviceItem } from '../types/booth';

const EXTERNAL_KEYWORDS = [
  'sony',
  'imaging edge',
  'cam link',
  'elgato',
  'capture',
  'hdmi',
  'usb video',
  'uvc',
  'canon',
  'eos',
  'nikon',
  'fuji',
  'lumix',
  'obs',
  'external',
  'brio',
  'avermedia',
  'blackmagic',
];

export function isLikelyExternalCamera(label: string): boolean {
  const lower = label.toLowerCase();
  return EXTERNAL_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function enumerateVideoCameras(): Promise<VideoDeviceItem[]> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return [];
  }
  const devices = await navigator.mediaDevices.enumerateDevices();
  const videoInputs = devices.filter((d) => d.kind === 'videoinput');

  return videoInputs.map((dev, index) => {
    const label = dev.label?.trim() || `Kamera ${index + 1}`;
    return {
      deviceId: dev.deviceId,
      label,
      isExternal: isLikelyExternalCamera(label),
    };
  });
}

export function supportsDirectoryPicker(): boolean {
  return (
    typeof window !== 'undefined' &&
    'showDirectoryPicker' in window &&
    typeof (window as unknown as { showDirectoryPicker?: unknown }).showDirectoryPicker ===
      'function'
  );
}

export async function pickTetherDirectory(): Promise<DirectoryHandleLike> {
  const picker = (
    window as unknown as {
      showDirectoryPicker: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<DirectoryHandleLike>;
    }
  ).showDirectoryPicker;

  return picker({ mode: 'read' });
}

export async function readImageFilesFromDirectory(
  dirHandle: DirectoryHandleLike
): Promise<{ key: string; file: File }[]> {
  const validExt = /\.(jpe?g|png|webp)$/i;
  const entries: { key: string; file: File }[] = [];

  for await (const handle of dirHandle.values()) {
    if (handle.kind === 'file' && validExt.test(handle.name)) {
      try {
        const file = await handle.getFile();
        entries.push({
          key: `${handle.name}-${file.size}-${file.lastModified}`,
          file,
        });
      } catch {
        // Skip files still being flushed by camera software
      }
    }
  }

  entries.sort((a, b) => a.file.lastModified - b.file.lastModified);
  return entries;
}
