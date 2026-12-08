"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Pause, Play } from "lucide-react";
import { renderToString } from "react-dom/server";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Icon {
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
  id: number;
}

interface IconCloudProps {
  icons?: React.ReactNode[];
  images?: string[];
  showControl?: boolean;
  size?: number;
  className?: string;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function subscribeReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function IconCloud({
  icons,
  images,
  showControl = true,
  size = 340,
  className,
}: IconCloudProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const effectivePaused = isPaused || prefersReducedMotion;
  const isDraggingRef = useRef(false);
  const isHoveringRef = useRef(false);
  const lastDragPosRef = useRef({ x: 0, y: 0 });
  const mousePosRef = useRef({ x: size / 2, y: size / 2 });
  const velocityRef = useRef({ x: 0.12, y: 0.48 });
  const targetRotationRef = useRef<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    distance: number;
    startTime: number;
    duration: number;
  } | null>(null);
  const animationFrameRef = useRef<number>(0);
  const startLoopRef = useRef<() => void>(() => {});
  const rotationRef = useRef({ x: 0.25, y: 0.4 });
  const iconCanvasesRef = useRef<HTMLCanvasElement[]>([]);
  const imagesLoadedRef = useRef<boolean[]>([]);

  // Create offscreen icon canvases once when icons/images change
  useEffect(() => {
    if (!icons && !images) return;

    const items = icons ?? images ?? [];
    imagesLoadedRef.current = new Array(items.length).fill(false);

    const iconResolution = 128; // HiDPI offscreen resolution for crisp rendering
    const newIconCanvases = items.map((item, index) => {
      const offscreen = document.createElement("canvas");
      offscreen.width = iconResolution;
      offscreen.height = iconResolution;
      const offCtx = offscreen.getContext("2d");

      if (offCtx) {
        if (images) {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = items[index] as string;
          img.onload = () => {
            offCtx.clearRect(0, 0, iconResolution, iconResolution);
            offCtx.beginPath();
            offCtx.arc(
              iconResolution / 2,
              iconResolution / 2,
              iconResolution / 2,
              0,
              Math.PI * 2
            );
            offCtx.closePath();
            offCtx.clip();
            offCtx.drawImage(img, 0, 0, iconResolution, iconResolution);
            imagesLoadedRef.current[index] = true;
          };
        } else {
          let svgString = renderToString(item as React.ReactElement);
          if (!svgString.includes("xmlns=")) {
            svgString = svgString.replace(
              "<svg",
              '<svg xmlns="http://www.w3.org/2000/svg"'
            );
          }
          const img = new Image();
          img.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString);
          img.onload = () => {
            offCtx.clearRect(0, 0, iconResolution, iconResolution);
            offCtx.drawImage(img, 0, 0, iconResolution, iconResolution);
            imagesLoadedRef.current[index] = true;
          };
        }
      }
      return offscreen;
    });

    iconCanvasesRef.current = newIconCanvases;
  }, [icons, images]);

  const sphereRadius = size * 0.31;

  // Generate initial icon positions on a Fibonacci sphere
  const iconPositions = useMemo(() => {
    const items = icons ?? images ?? [];
    const newIcons: Icon[] = [];
    const numIcons = items.length || 20;

    const offset = 2 / numIcons;
    const increment = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < numIcons; i++) {
      const y = i * offset - 1 + offset / 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * increment;

      const x = Math.cos(phi) * r;
      const z = Math.sin(phi) * r;

      newIcons.push({
        x: x * sphereRadius,
        y: y * sphereRadius,
        z: z * sphereRadius,
        scale: 1,
        opacity: 1,
        id: i,
      });
    }
    return newIcons;
  }, [icons, images, sphereRadius]);

  const getCanvasCoordinates = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: size / 2, y: size / 2 };
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: size / 2, y: size / 2 };
    return {
      x: ((clientX - rect.left) / rect.width) * size,
      y: ((clientY - rect.top) / rect.height) * size,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y } = getCanvasCoordinates(e.clientX, e.clientY);

    for (const icon of iconPositions) {
      const cosX = Math.cos(rotationRef.current.x);
      const sinX = Math.sin(rotationRef.current.x);
      const cosY = Math.cos(rotationRef.current.y);
      const sinY = Math.sin(rotationRef.current.y);

      const rotatedX = icon.x * cosY - icon.z * sinY;
      const rotatedZ = icon.x * sinY + icon.z * cosY;
      const rotatedY = icon.y * cosX + rotatedZ * sinX;

      const screenX = size / 2 + rotatedX;
      const screenY = size / 2 + rotatedY;

      const scale = (rotatedZ + 200) / 300;
      const radius = 20 * scale;
      const dx = x - screenX;
      const dy = y - screenY;

      if (dx * dx + dy * dy < radius * radius) {
        const targetX = -Math.atan2(
          icon.y,
          Math.sqrt(icon.x * icon.x + icon.z * icon.z)
        );
        const targetY = Math.atan2(icon.x, icon.z);

        const currentX = rotationRef.current.x;
        const currentY = rotationRef.current.y;
        const distance = Math.sqrt(
          Math.pow(targetX - currentX, 2) + Math.pow(targetY - currentY, 2)
        );

        const duration = Math.min(2000, Math.max(800, distance * 1000));

        targetRotationRef.current = {
          x: targetX,
          y: targetY,
          startX: currentX,
          startY: currentY,
          distance,
          startTime: performance.now(),
          duration,
        };
        startLoopRef.current();
        return;
      }
    }

    targetRotationRef.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDraggingRef.current = true;
    setIsDragging(true);
    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    startLoopRef.current();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoordinates(e.clientX, e.clientY);
    mousePosRef.current = coords;
    isHoveringRef.current = true;

    if (isDraggingRef.current) {
      const deltaX = e.clientX - lastDragPosRef.current.x;
      const deltaY = e.clientY - lastDragPosRef.current.y;

      const stepX = deltaY * 0.004;
      const stepY = deltaX * 0.004;

      rotationRef.current = {
        x: rotationRef.current.x + stepX,
        y: rotationRef.current.y + stepY,
      };

      // Preserve drag momentum for a smooth release
      velocityRef.current = {
        x: Math.max(-2.5, Math.min(2.5, stepX * 30)),
        y: Math.max(-2.5, Math.min(2.5, stepY * 30)),
      };

      lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isHoveringRef.current = false;
    handlePointerUp(e);
  };

  // Animation and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const backingSize = Math.round(size * dpr);
    if (canvas.width !== backingSize || canvas.height !== backingSize) {
      canvas.width = backingSize;
      canvas.height = backingSize;
    }

    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const halfSize = size / 2;
      const activeTarget = targetRotationRef.current;

      if (activeTarget) {
        const elapsed = now - activeTarget.startTime;
        const progress = Math.min(1, elapsed / activeTarget.duration);
        const easedProgress = easeOutCubic(progress);

        rotationRef.current = {
          x:
            activeTarget.startX +
            (activeTarget.x - activeTarget.startX) * easedProgress,
          y:
            activeTarget.startY +
            (activeTarget.y - activeTarget.startY) * easedProgress,
        };

        if (progress >= 1) {
          targetRotationRef.current = null;
        }
      } else if (!isDraggingRef.current && !effectivePaused) {
        let targetVx = 0.12;
        let targetVy = 0.48;

        if (isHoveringRef.current) {
          const nx = Math.max(
            -1,
            Math.min(1, (mousePosRef.current.x - halfSize) / halfSize)
          );
          const ny = Math.max(
            -1,
            Math.min(1, (mousePosRef.current.y - halfSize) / halfSize)
          );
          targetVx = ny * 0.9;
          targetVy = nx * 1.1;
        }

        const blend = 1 - Math.exp(-5 * dt);
        velocityRef.current = {
          x: velocityRef.current.x + (targetVx - velocityRef.current.x) * blend,
          y: velocityRef.current.y + (targetVy - velocityRef.current.y) * blend,
        };

        rotationRef.current = {
          x: rotationRef.current.x + velocityRef.current.x * dt,
          y: rotationRef.current.y + velocityRef.current.y * dt,
        };
      }

      // Project and depth-sort icons back-to-front so closer icons overlap cleanly
      const cosX = Math.cos(rotationRef.current.x);
      const sinX = Math.sin(rotationRef.current.x);
      const cosY = Math.cos(rotationRef.current.y);
      const sinY = Math.sin(rotationRef.current.y);

      const projected = iconPositions
        .map((icon, index) => {
          const rotatedX = icon.x * cosY - icon.z * sinY;
          const rotatedZ = icon.x * sinY + icon.z * cosY;
          const rotatedY = icon.y * cosX + rotatedZ * sinX;
          return { index, icon, rotatedX, rotatedY, rotatedZ };
        })
        .sort((a, b) => a.rotatedZ - b.rotatedZ);

      projected.forEach(({ index, icon, rotatedX, rotatedY, rotatedZ }) => {
        const scale = (rotatedZ + 200) / 300;
        const opacity = Math.max(0.22, Math.min(1, (rotatedZ + 140) / 200));

        ctx.save();
        ctx.translate(halfSize + rotatedX, halfSize + rotatedY);
        ctx.scale(scale, scale);
        ctx.globalAlpha = opacity;

        if (icons || images) {
          if (iconCanvasesRef.current[index] && imagesLoadedRef.current[index]) {
            ctx.drawImage(iconCanvasesRef.current[index], -18, -18, 36, 36);
          }
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fillStyle = "#4444ff";
          ctx.fill();
          ctx.fillStyle = "white";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "14px sans-serif";
          ctx.fillText(`${icon.id + 1}`, 0, 0);
        }

        ctx.restore();
      });

      const hasPendingAssets =
        Boolean(icons || images) &&
        !imagesLoadedRef.current.every((loaded) => loaded);
      const shouldContinue =
        !effectivePaused ||
        isDraggingRef.current ||
        targetRotationRef.current !== null ||
        hasPendingAssets;

      if (shouldContinue) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        animationFrameRef.current = 0;
      }
    };

    startLoopRef.current = () => {
      if (!animationFrameRef.current) {
        lastTime = performance.now();
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      startLoopRef.current = () => {};
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = 0;
      }
    };
  }, [icons, images, iconPositions, effectivePaused, size]);

  return (
    <div className={cn("relative inline-block", className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className="max-w-full h-auto touch-none cursor-grab active:cursor-grabbing rounded-xl"
        aria-label="Interactive 3D Icon Cloud"
        role="img"
      />
      {showControl && (
        <Button
          variant="outline"
          size="icon"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-label={isPaused ? "Play Animation" : "Pause Animation"}
          className="absolute top-2 right-2 size-8 rounded-full bg-background/80 backdrop-blur-sm"
        >
          {isPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
        </Button>
      )}
    </div>
  );
}
