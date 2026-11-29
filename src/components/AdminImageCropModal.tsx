import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Crop, RotateCcw, Loader2, Check } from 'lucide-react';
import { uploadScholarshipImage } from '../services/adminService';

interface Props {
  file: File;
  scholarshipId: string;
  onCancel: () => void;
  onComplete: (result: { url: string; method: 'storage' | 'firestore_compressed'; sizeKB: number }) => void;
}

export const AdminImageCropModal: React.FC<Props> = ({
  file,
  scholarshipId,
  onCancel,
  onComplete
}) => {
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const CROP_WIDTH = 800;
  const CROP_HEIGHT = 450; // 16:9

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImageEl(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    img.onerror = () => {
      setError('Could not load selected image. Please choose a valid JPG, PNG, or WebP file.');
    };
    img.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageEl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CROP_WIDTH, CROP_HEIGHT);
    const bgColor =
      getComputedStyle(document.documentElement).getPropertyValue('--theme-surface-subtle').trim() ||
      'Canvas';
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CROP_WIDTH, CROP_HEIGHT);

    // Base cover scale so the image fills the 16:9 crop area at zoom = 1
    const baseScale = Math.max(CROP_WIDTH / imageEl.width, CROP_HEIGHT / imageEl.height);
    const scale = baseScale * zoom;
    const drawW = imageEl.width * scale;
    const drawH = imageEl.height * scale;

    const maxX = Math.max(0, (drawW - CROP_WIDTH) / 2);
    const maxY = Math.max(0, (drawH - CROP_HEIGHT) / 2);
    const clampedX = Math.max(-maxX, Math.min(maxX, offset.x));
    const clampedY = Math.max(-maxY, Math.min(maxY, offset.y));

    const drawX = (CROP_WIDTH - drawW) / 2 + clampedX;
    const drawY = (CROP_HEIGHT - drawH) / 2 + clampedY;

    ctx.drawImage(imageEl, drawX, drawY, drawW, drawH);
  }, [imageEl, zoom, offset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleApplyCrop = async () => {
    if (!canvasRef.current) return;
    setProcessing(true);
    setError(null);
    try {
      const result = await uploadScholarshipImage(canvasRef.current, scholarshipId || 'scholarship');
      onComplete(result);
    } catch (err: any) {
      setError(err?.message || 'Failed to crop and process image.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-surface rounded-2xl border border-border shadow-elevated overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2 min-w-0">
            <Crop className="w-4 h-4 text-primary-text shrink-0" />
            <h3 className="text-sm font-bold text-text truncate">
              Crop Cover Image (16:9 · Max 300 KB after compression)
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-text-muted hover:bg-surface-subtle cursor-pointer"
            aria-label="Close crop modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-danger-soft border border-danger-border text-xs text-danger-text">
              {error}
            </div>
          )}

          <div className="relative rounded-xl overflow-hidden border border-border-strong bg-surface-subtle">
            <canvas
              ref={canvasRef}
              width={CROP_WIDTH}
              height={CROP_HEIGHT}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full aspect-16/9 cursor-grab active:cursor-grabbing touch-none block"
            />
            <div className="pointer-events-none absolute inset-0 border-2 border-border-strong/50 rounded-xl" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                className="p-2 rounded-lg border border-border-strong hover:bg-surface-subtle text-text cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-primary cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                className="p-2 rounded-lg border border-border-strong hover:bg-surface-subtle text-text cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="font-mono text-text-muted tabular-nums w-12 text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-strong text-text hover:bg-surface-subtle cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <p className="text-[11px] text-text-muted">
            Drag to reposition inside the 16:9 frame. Image will upload to Firebase Storage or compress under 300 KB automatically.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-border bg-surface-subtle">
          <button
            type="button"
            onClick={onCancel}
            disabled={processing}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-border-strong text-text hover:bg-surface cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={processing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary hover:bg-primary-hover text-primary-foreground cursor-pointer disabled:opacity-60"
          >
            {processing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Compressing &amp; Saving...</span>
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Crop &amp; Use Image</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
