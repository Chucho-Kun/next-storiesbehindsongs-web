"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import type { BandSummary } from "@/db/queries";
import { bandLogoBackground } from "@/shared/ui/band-logo-backgrounds";

/** 200 px de tarjeta + 56 px de `gap-14`. */
const SCROLL_STEP = 256;

type DragState = {
  pointerId: number | null;
  startX: number;
  startScrollLeft: number;
  moved: boolean;
};

const initialDragState: DragState = {
  pointerId: null,
  startX: 0,
  startScrollLeft: 0,
  moved: false,
};

export function BandsCarouselTrack({ bands }: { bands: BandSummary[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState>({ ...initialDragState });
  const suppressClickRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag.pointerId === null || drag.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(drag.pointerId)) {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    }
    if (drag.moved) suppressClickRef.current = true;

    dragRef.current = { ...initialDragState };
    setIsDragging(false);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    // Si el arrastre anterior no llegó a emitir `click`, el primer clic real
    // posterior no debe quedar suprimido.
    suppressClickRef.current = false;

    if (event.button !== 0 || event.pointerType !== "mouse") return;

    event.preventDefault();
    const container = event.currentTarget;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: container.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (drag.pointerId === null || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > 5) drag.moved = true;
    // La captura se toma al superar el umbral, no en `pointerdown`: capturar
    // antes retargetea el `click` al contenedor y un clic normal no navegaría.
    if (drag.moved && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    event.currentTarget.scrollLeft = drag.startScrollLeft - deltaX;
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    containerRef.current?.scrollBy({
      left: event.key === "ArrowLeft" ? -SCROLL_STEP : SCROLL_STEP,
    });
  }

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="More popular bands"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onClickCapture={handleClickCapture}
      onDragStart={(event) => event.preventDefault()}
      onKeyDown={handleKeyDown}
      className={`overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400 [&::-webkit-scrollbar]:hidden ${
        isDragging ? "cursor-grabbing select-none" : "cursor-grab"
      }`}
    >
      <ul className="flex w-max flex-nowrap gap-14">
        {bands.map((band) => (
          <li key={band.slug} className="w-[200px] shrink-0">
            <Link
              href={`/bands/${band.slug}/`}
              aria-label={`${band.name} stories`}
              className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-title"
            >
              <div
                className="relative h-[100px] w-full overflow-hidden rounded-lg transition-opacity group-hover:opacity-80"
                style={{ backgroundColor: bandLogoBackground(band.slug) }}
              >
                <Image
                  src={band.logoPath}
                  alt=""
                  fill
                  sizes="200px"
                  draggable={false}
                  className="object-contain"
                />
              </div>
              <p className="mt-2 line-clamp-3 min-h-[75px] text-[13px] font-bold leading-snug text-neutral-900">
                {band.description ? (
                  band.description
                ) : (
                  <span translate="no" className="notranslate">
                    {band.name}
                  </span>
                )}
              </p>
              {band.genre && (
                <p className="mt-2 truncate text-[14px] uppercase tracking-wide text-neutral-500">
                  {band.genre}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
