import { Dispatch, SetStateAction, useCallback, useEffect, useRef, useState } from 'react';
import { DirectoryHandleLike, VideoDeviceItem } from '../types/booth';
import {
  enumerateVideoCameras,
  isLikelyExternalCamera,
  pickTetherDirectory,
  readImageFilesFromDirectory,
  supportsDirectoryPicker,
} from '../utils/cameraDevices';
import { readFileAsDataUrl } from '../utils/helpers';
import { playBeepSound, playShutterSound } from '../utils/sound';

interface UseCameraBoothOptions {
  requiredShots: number;
  capturedPhotos: (string | null)[];
  setCapturedPhotos: Dispatch<SetStateAction<(string | null)[]>>;
  isCaptureViewActive: boolean;
  onNotify: (message: string) => void;
}

export function useCameraBooth({
  requiredShots,
  capturedPhotos,
  setCapturedPhotos,
  isCaptureViewActive,
  onNotify,
}: UseCameraBoothOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sequenceCancelRef = useRef<boolean>(false);
  const seenTetherKeysRef = useRef<Set<string>>(new Set());

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [videoDevices, setVideoDevices] = useState<VideoDeviceItem[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [hdQuality, setHdQuality] = useState<boolean>(true);

  const [tetherDir, setTetherDir] = useState<DirectoryHandleLike | null>(null);
  const [tetherActive, setTetherActive] = useState<boolean>(false);

  const [isMirrored, setIsMirrored] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3);
  const [countdownDisplay, setCountdownDisplay] = useState<number | null>(null);
  const [isCapturingSequence, setIsCapturingSequence] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  const refreshDevices = useCallback(async () => {
    try {
      const list = await enumerateVideoCameras();
      setVideoDevices(list);
      setSelectedDeviceId((prev) => {
        if (prev && list.some((d) => d.deviceId === prev)) return prev;
        const ext = list.find((d) => d.isExternal);
        return ext?.deviceId ?? list[0]?.deviceId ?? '';
      });
    } catch {
      // Ignore device enumeration errors
    }
  }, []);

  useEffect(() => {
    refreshDevices();
    const mediaDevices = navigator.mediaDevices;
    if (!mediaDevices?.addEventListener) return;
    mediaDevices.addEventListener('devicechange', refreshDevices);
    return () => {
      mediaDevices.removeEventListener('devicechange', refreshDevices);
    };
  }, [refreshDevices]);

  const stopCamera = useCallback(() => {
    sequenceCancelRef.current = true;
    setIsCapturingSequence(false);
    setCountdownDisplay(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (overrideDeviceId?: string, overrideHd?: boolean) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Browser tidak mendukung kamera langsung. Silakan buka Pengaturan untuk Upload Foto.'
        );
        return;
      }

      const targetId = overrideDeviceId ?? selectedDeviceId;
      const useHd = overrideHd ?? hdQuality;

      setCameraLoading(true);
      setCameraError(null);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      const openStream = async (deviceId?: string) => {
        const videoConstraint: MediaTrackConstraints = deviceId
          ? {
              deviceId: { exact: deviceId },
              width: { ideal: useHd ? 1920 : 1280 },
              height: { ideal: useHd ? 1080 : 720 },
            }
          : {
              facingMode: 'user',
              width: { ideal: useHd ? 1920 : 1280 },
              height: { ideal: useHd ? 1080 : 960 },
            };

        return navigator.mediaDevices.getUserMedia({
          video: videoConstraint,
          audio: false,
        });
      };

      try {
        let stream: MediaStream;
        try {
          stream = await openStream(targetId || undefined);
        } catch {
          if (!targetId) throw new Error('Kamera gagal dibuka');
          // Graceful fallback if selected external camera was unplugged
          stream = await openStream(undefined);
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);

        const updatedList = await enumerateVideoCameras();
        setVideoDevices(updatedList);

        const trackDeviceId = stream.getVideoTracks()[0]?.getSettings()?.deviceId;
        if (trackDeviceId) {
          setSelectedDeviceId(trackDeviceId);
          const matched = updatedList.find((d) => d.deviceId === trackDeviceId);
          if (matched && isLikelyExternalCamera(matched.label)) {
            setIsMirrored(false);
          }
        }
      } catch {
        setCameraError(
          'Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan Pengaturan untuk Upload / Tethering.'
        );
        setCameraActive(false);
      } finally {
        setCameraLoading(false);
      }
    },
    [hdQuality, selectedDeviceId]
  );

  const selectCameraDevice = useCallback(
    async (newDeviceId: string) => {
      setSelectedDeviceId(newDeviceId);
      const chosen = videoDevices.find((d) => d.deviceId === newDeviceId);
      if (chosen) {
        setIsMirrored(!chosen.isExternal);
      }
      if (cameraActive) {
        await startCamera(newDeviceId, hdQuality);
        onNotify(`Kamera dialihkan ke ${chosen?.label || 'perangkat terpilih'}.`);
      }
    },
    [cameraActive, hdQuality, onNotify, startCamera, videoDevices]
  );

  const toggleHdQuality = useCallback(async () => {
    const nextHd = !hdQuality;
    setHdQuality(nextHd);
    if (cameraActive) {
      await startCamera(selectedDeviceId, nextHd);
      onNotify(nextHd ? 'Resolusi Full HD 1080p aktif.' : 'Resolusi Standar 720p aktif.');
    }
  }, [cameraActive, hdQuality, onNotify, selectedDeviceId, startCamera]);

  const startTethering = useCallback(async () => {
    if (!supportsDirectoryPicker()) {
      onNotify('Gunakan Chrome atau Edge untuk Mode Tethering Folder.');
      return;
    }

    try {
      const dirHandle = await pickTetherDirectory();
      const existing = await readImageFilesFromDirectory(dirHandle);
      const initialKeys = new Set<string>();
      existing.forEach((item) => initialKeys.add(item.key));
      seenTetherKeysRef.current = initialKeys;

      setTetherDir(dirHandle);
      setTetherActive(true);
      onNotify(`Tethering memantau folder "${dirHandle.name}".`);
    } catch {
      // User cancelled picker
    }
  }, [onNotify]);

  const stopTethering = useCallback(() => {
    setTetherActive(false);
    setTetherDir(null);
    seenTetherKeysRef.current.clear();
    onNotify('Tethering dihentikan.');
  }, [onNotify]);

  // Poll hot-folder for incoming camera images
  useEffect(() => {
    if (!tetherActive || !tetherDir) return;

    const interval = window.setInterval(async () => {
      try {
        const files = await readImageFilesFromDirectory(tetherDir);
        const newEntries = files.filter((f) => !seenTetherKeysRef.current.has(f.key));
        if (newEntries.length === 0) return;

        for (const entry of newEntries) {
          seenTetherKeysRef.current.add(entry.key);
          const dataUrl = await readFileAsDataUrl(entry.file);

          if (dataUrl) {
            if (soundEnabled) playShutterSound();
            setCapturedPhotos((prev) => {
              const next = [...prev];
              const emptyIdx = next.slice(0, requiredShots).findIndex((p) => p === null);
              if (emptyIdx !== -1) {
                next[emptyIdx] = dataUrl;
              } else {
                for (let i = 0; i < requiredShots - 1; i++) {
                  next[i] = next[i + 1];
                }
                next[requiredShots - 1] = dataUrl;
              }
              return next;
            });
            onNotify(`Foto kamera diterima (${entry.file.name}).`);
          }
        }
      } catch {
        // Ignore transient write lock
      }
    }, 850);

    return () => window.clearInterval(interval);
  }, [onNotify, requiredShots, setCapturedPhotos, soundEnabled, tetherActive, tetherDir]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Re-attach stream when returning to capture view
  useEffect(() => {
    if (isCaptureViewActive && cameraActive && streamRef.current && videoRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive, isCaptureViewActive]);

  const captureRawFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !streamRef.current || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.save();
    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.94);
  }, [isMirrored]);

  const triggerShutterEffects = useCallback(() => {
    if (soundEnabled) playShutterSound();
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 200);
  }, [soundEnabled]);

  const runCountdown = useCallback(
    async (seconds: number): Promise<boolean> => {
      if (seconds <= 0) return !sequenceCancelRef.current;
      for (let s = seconds; s >= 1; s--) {
        if (sequenceCancelRef.current || !streamRef.current) {
          setCountdownDisplay(null);
          return false;
        }
        setCountdownDisplay(s);
        if (soundEnabled) playBeepSound(s === 1);
        await new Promise((r) => setTimeout(r, 950));
      }
      setCountdownDisplay(null);
      return !sequenceCancelRef.current && Boolean(streamRef.current);
    },
    [soundEnabled]
  );

  const shootSingle = useCallback(
    async (explicitIndex?: number) => {
      if (!cameraActive || isCapturingSequence) return;
      const nextEmpty = capturedPhotos.slice(0, requiredShots).findIndex((p) => p === null);
      const targetIdx =
        explicitIndex !== undefined ? explicitIndex : nextEmpty !== -1 ? nextEmpty : 0;

      sequenceCancelRef.current = false;
      setIsCapturingSequence(true);

      const ok = await runCountdown(countdownSeconds);
      if (ok && !sequenceCancelRef.current) {
        const dataUrl = captureRawFrame();
        if (dataUrl) {
          triggerShutterEffects();
          setCapturedPhotos((prev) => {
            const next = [...prev];
            next[targetIdx] = dataUrl;
            return next;
          });
        }
      }
      setIsCapturingSequence(false);
      setCountdownDisplay(null);
    },
    [
      cameraActive,
      captureRawFrame,
      capturedPhotos,
      countdownSeconds,
      isCapturingSequence,
      requiredShots,
      runCountdown,
      setCapturedPhotos,
      triggerShutterEffects,
    ]
  );

  const shootAutoSequence = useCallback(async () => {
    if (!cameraActive || isCapturingSequence) return;

    sequenceCancelRef.current = false;
    setIsCapturingSequence(true);

    const activeSlice = capturedPhotos.slice(0, requiredShots);
    const allFilled = activeSlice.every((p) => p !== null);

    let workingPhotos = [...capturedPhotos];
    if (allFilled) {
      workingPhotos = [null, null, null, null];
      setCapturedPhotos([null, null, null, null]);
    }

    for (let i = 0; i < requiredShots; i++) {
      if (sequenceCancelRef.current || !streamRef.current) break;
      if (workingPhotos[i] !== null) continue;

      const ok = await runCountdown(countdownSeconds);
      if (!ok || sequenceCancelRef.current || !streamRef.current) break;

      const dataUrl = captureRawFrame();
      if (dataUrl) {
        triggerShutterEffects();
        workingPhotos[i] = dataUrl;
        setCapturedPhotos([...workingPhotos]);
      }

      if (i < requiredShots - 1 && !sequenceCancelRef.current) {
        await new Promise((r) => setTimeout(r, countdownSeconds === 0 ? 750 : 550));
      }
    }

    setIsCapturingSequence(false);
    setCountdownDisplay(null);
  }, [
    cameraActive,
    captureRawFrame,
    capturedPhotos,
    countdownSeconds,
    isCapturingSequence,
    requiredShots,
    runCountdown,
    setCapturedPhotos,
    triggerShutterEffects,
  ]);

  const cancelSequence = useCallback(() => {
    sequenceCancelRef.current = true;
    setIsCapturingSequence(false);
    setCountdownDisplay(null);
  }, []);

  return {
    videoRef,
    cameraActive,
    cameraLoading,
    cameraError,
    videoDevices,
    selectedDeviceId,
    hdQuality,
    tetherDir,
    tetherActive,
    isMirrored,
    setIsMirrored,
    soundEnabled,
    setSoundEnabled,
    countdownSeconds,
    setCountdownSeconds,
    countdownDisplay,
    isCapturingSequence,
    flashActive,
    refreshDevices,
    startCamera,
    stopCamera,
    selectCameraDevice,
    toggleHdQuality,
    startTethering,
    stopTethering,
    shootSingle,
    shootAutoSequence,
    cancelSequence,
  };
}
