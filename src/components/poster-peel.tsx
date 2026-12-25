"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Layers3,
  MoveUp,
  RotateCcw,
} from "lucide-react";
import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { withBase } from "@/lib/utils";
import styles from "./poster-peel.module.css";

type LayerId = "raw" | "cutout" | "type" | "grain";
type ActiveLayer = LayerId | "all";

const LAYERS: Array<{
  id: LayerId;
  number: string;
  label: string;
  description: string;
}> = [
  { id: "raw", number: "01", label: "Raw photo", description: "The unedited frame." },
  { id: "cutout", number: "02", label: "Cutout", description: "Subject, separated." },
  { id: "type", number: "03", label: "Giant type", description: "Scale as attitude." },
  { id: "grain", number: "04", label: "Grain", description: "The final texture." },
];

const RAW_IMAGE = "/images/poster-peel/raw-car.jpg";
const CUTOUT_IMAGE = "/images/poster-peel/car-cutout.png";

function clamp(value: number) {
  return Math.min(100, Math.max(0, value));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}

function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(
    image,
    x + (width - drawWidth) / 2,
    y + (height - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );
}

export function PosterPeel() {
  const [peel, setPeel] = useState(0);
  const [activeLayer, setActiveLayer] = useState<ActiveLayer>("all");
  const [isDragging, setIsDragging] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const dragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    peel: number;
  } | null>(null);
  const typeRef = useRef<HTMLDivElement>(null);

  const progress = peel / 100;
  const isIsolated = activeLayer !== "all";

  const changePeel = (value: number) => {
    setPeel(clamp(value));
    setActiveLayer("all");
    setDownloadError("");
  };

  const selectLayer = (id: LayerId) => {
    setActiveLayer((current) => (current === id ? "all" : id));
    setPeel(0);
    setDownloadError("");
  };

  const reset = () => {
    setPeel(0);
    setActiveLayer("all");
    setDownloadError("");
  };

  const layerTransform = (id: LayerId) => {
    if (isIsolated) return activeLayer === id ? "none" : undefined;
    if (id === "raw") return `scale(${1 - progress * 0.04})`;
    if (id === "cutout") {
      return `translate(${progress * 4}%, ${progress * 3}%) rotate(${progress * 4}deg)`;
    }
    if (id === "type") {
      return `translate(${progress * 4}%, ${progress * -3}%) rotate(${progress * -3}deg)`;
    }
    return `translate(${progress * -5}%, ${progress * 9}%) rotate(${progress * -4}deg)`;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      peel,
    };
    setActiveLayer("all");
    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    const verticalDelta = (drag.y - event.clientY) * 0.45;
    const horizontalDelta = (event.clientX - drag.x) * 0.15;
    setPeel(clamp(drag.peel + verticalDelta + horizontalDelta));
  };

  const finishDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleKeyboard = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowRight") {
      event.preventDefault();
      changePeel(peel + 5);
    } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
      event.preventDefault();
      changePeel(peel - 5);
    } else if (event.key === "Home") {
      event.preventDefault();
      changePeel(0);
    } else if (event.key === "End") {
      event.preventDefault();
      changePeel(100);
    }
  };

  const downloadPoster = async () => {
    setIsDownloading(true);
    setDownloadError("");
    try {
      await document.fonts.ready;
      const [raw, cutout] = await Promise.all([
        loadImage(withBase(RAW_IMAGE)),
        loadImage(withBase(CUTOUT_IMAGE)),
      ]);

      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1500;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");

      drawCover(context, raw, 0, 0, canvas.width, canvas.height);

      // Match the transparent cutout's position in the CSS artboard.
      const cutoutWidth = canvas.width;
      const cutoutHeight = (cutoutWidth * cutout.naturalHeight) / cutout.naturalWidth;
      context.drawImage(cutout, 0, canvas.height - cutoutHeight + 30, cutoutWidth, cutoutHeight);

      const displayFamily = typeRef.current
        ? getComputedStyle(typeRef.current).fontFamily
        : "sans-serif";
      const monoFamily = getComputedStyle(document.body).fontFamily;
      context.fillStyle = "#f5f2ff";
      context.textBaseline = "top";
      context.font = `500 22px ${monoFamily}`;
      context.fillText("JUWAIN / POSTER STUDY", 72, 104);
      context.font = `700 300px ${displayFamily}`;
      context.fillText("3607", 66, 154);
      context.font = `500 22px ${monoFamily}`;
      context.fillText("ALWAYS THE BEST", 76, 475);
      context.textAlign = "right";
      context.fillText("NISSAN 370Z", 1124, 475);
      context.textAlign = "left";

      // A deterministic grain tile keeps downloads reproducible.
      const noise = document.createElement("canvas");
      noise.width = 300;
      noise.height = 375;
      const noiseContext = noise.getContext("2d");
      if (!noiseContext) throw new Error("Canvas is unavailable");
      const noiseData = noiseContext.createImageData(noise.width, noise.height);
      let seed = 3607;
      for (let i = 0; i < noiseData.data.length; i += 4) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const value = seed & 255;
        noiseData.data[i] = value;
        noiseData.data[i + 1] = value;
        noiseData.data[i + 2] = value;
        noiseData.data[i + 3] = 255;
      }
      noiseContext.putImageData(noiseData, 0, 0);
      context.save();
      context.globalAlpha = 0.18;
      context.globalCompositeOperation = "soft-light";
      context.drawImage(noise, 0, 0, canvas.width, canvas.height);
      context.restore();

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) resolve(result);
          else reject(new Error("Could not create the poster"));
        }, "image/png");
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "juwain-poster-peel-3607.png";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : "Could not create the poster download.",
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark}>
          Juwain Haque
        </Link>
        <div className={styles.headerActions}>
          <Link href="/work" className={styles.backLink}>
            Selected work <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.intro}>
          <div>
            <p className={styles.eyebrow}>Interactive study / 001</p>
            <h1 className={styles.title}>
              Poster
              <span>Peel</span>
            </h1>
          </div>
          <div className={styles.introCopy}>
            <p>An interactive study in separation.</p>
            <p>
              Drag the finished poster apart to reveal the raw frame. Then isolate
              the cutout, oversized type, and grain—the decisions underneath.
            </p>
          </div>
        </div>

        <div className={styles.workspace}>
          <div className={styles.stageColumn}>
            <div className={styles.stageMeta}>
              <span>Nissan 370Z / Poster study</span>
              <span>{isIsolated ? `Viewing ${activeLayer}` : `${peel}% peeled`}</span>
            </div>
            <div className={styles.artboardShell}>
              <div
                className={`${styles.artboard} ${isDragging ? styles.isDragging : ""}`}
                data-active={activeLayer}
                role="group"
                aria-label="Interactive poster peel. Drag upward or use arrow keys to change the layer separation."
                tabIndex={0}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
                onKeyDown={handleKeyboard}
              >
                <div
                  className={`${styles.layer} ${styles.rawLayer}`}
                  style={{
                    transform: layerTransform("raw"),
                    filter: isIsolated
                      ? "none"
                      : `brightness(${1 - progress * 0.18}) saturate(${1 - progress * 0.2})`,
                  }}
                >
                  <img
                    src={withBase(RAW_IMAGE)}
                    alt="Raw photograph of a silver sports car in a garage"
                    draggable={false}
                  />
                </div>
                <div
                  className={`${styles.layer} ${styles.cutoutLayer}`}
                  style={{ transform: layerTransform("cutout") }}
                >
                  <img
                    src={withBase(CUTOUT_IMAGE)}
                    alt="Isolated silver sports car cutout"
                    draggable={false}
                  />
                </div>
                <div
                  ref={typeRef}
                  className={`${styles.layer} ${styles.typeLayer}`}
                  style={{ transform: layerTransform("type") }}
                >
                  <div className={styles.typeKicker}>JUWAIN / POSTER STUDY</div>
                  <div className={styles.typeWord}>3607</div>
                  <div className={styles.typeSub}>
                    <span>ALWAYS THE BEST</span>
                    <span>NISSAN 370Z</span>
                  </div>
                </div>
                <div
                  className={`${styles.layer} ${styles.grainLayer}`}
                  style={{ transform: layerTransform("grain") }}
                  aria-hidden="true"
                />
                <div className={styles.artboardChrome} aria-hidden="true">
                  <span>DRAG / 01—04</span>
                  <span>RAW → FORM</span>
                </div>
              </div>
            </div>
            <div className={styles.dragHint}>
              <MoveUp size={15} aria-hidden="true" />
              <span>Drag upward to peel · or use the slider</span>
              <span className={styles.dragHintLine} aria-hidden="true" />
            </div>
          </div>

          <aside className={styles.panel} aria-label="Poster layer controls">
            <div className={styles.panelHeading}>
              <span>The stack</span>
              <span>04 layers</span>
            </div>
            <button
              type="button"
              className={`${styles.allLayers} ${activeLayer === "all" ? styles.allLayersActive : ""}`}
              onClick={() => {
                setActiveLayer("all");
                setDownloadError("");
              }}
              aria-pressed={activeLayer === "all"}
            >
              <Layers3 size={16} aria-hidden="true" />
              All layers
              <span aria-hidden="true">↗</span>
            </button>
            <div className={styles.layerList}>
              {LAYERS.map((layer) => {
                const selected = activeLayer === layer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    className={`${styles.layerButton} ${selected ? styles.layerButtonActive : ""}`}
                    onClick={() => selectLayer(layer.id)}
                    aria-pressed={selected}
                  >
                    <span className={styles.layerNumber}>{layer.number}</span>
                    <span className={styles.layerText}>
                      <span className={styles.layerName}>{layer.label}</span>
                      <span className={styles.layerDescription}>{layer.description}</span>
                    </span>
                    <span className={styles.layerAction}>{selected ? "Viewing" : "View"}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.controlBlock}>
              <div className={styles.controlLabel}>
                <label htmlFor="poster-peel-progress">Peel progress</label>
                <output htmlFor="poster-peel-progress">{peel}%</output>
              </div>
              <input
                id="poster-peel-progress"
                className={styles.range}
                type="range"
                min="0"
                max="100"
                step="1"
                value={peel}
                onChange={(event) => changePeel(Number(event.target.value))}
                aria-label="Peel progress"
              />
              <div className={styles.rangeLabels}>
                <span>Composed</span>
                <span>Exploded</span>
              </div>
            </div>

            <div className={styles.buttonRow}>
              <button type="button" className={styles.secondaryButton} onClick={reset}>
                <RotateCcw size={14} aria-hidden="true" /> Reset
              </button>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() => changePeel(100)}
              >
                Explode <MoveUp size={14} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className={styles.downloadButton}
              onClick={downloadPoster}
              disabled={isDownloading}
            >
              <Download size={16} aria-hidden="true" />
              {isDownloading ? "Preparing poster…" : "Download poster"}
              {!isDownloading && <ArrowUpRight size={15} aria-hidden="true" />}
            </button>
            {downloadError && (
              <p className={styles.downloadError} role="alert">
                {downloadError}
              </p>
            )}
            <p className={styles.panelNote}>
              Select a layer to inspect it. Download exports the composed poster as a PNG.
            </p>
          </aside>
        </div>

        <div className={styles.footerNote}>
          <span>One poster. Four decisions.</span>
          <Link href="/work">
            Back to selected work <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </main>

      <footer className={styles.footer}>
        <span>© 2026 Juwain Haque</span>
        <span>Poster Peel / Interactive study</span>
      </footer>
    </div>
  );
}
