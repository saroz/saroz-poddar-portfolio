'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { copy } from '@/content/resume';
import type { Tile } from '../engine/types';
import './board.css';

// A row of letter tiles you reorder by dragging: the dragged tile follows the pointer and the
// tiles between its start and the hover slot slide aside, so a gap opens where it will land.
// Also: tap a tile, then tap where it should go; or Space to pick up, arrows to carry, Space to drop.
// The board is controlled. It reports moves through onMove and never changes tiles itself.

const text = copy.game.board;

type Props = {
  tiles: Tile[];
  word: string;
  onMove: (from: number, to: number) => void;
  /** Called with screen-reader text for picks and drops (moves are announced by the parent). */
  onAnnounce?: (message: string) => void;
  /** Solved boards turn red and stop accepting moves. */
  solved?: boolean;
  /** Changes when a new word starts, so tile keys and focus reset. */
  roundKey: string;
  label?: string;
  /** lg: bigger tiles for the full-screen Focus view. */
  size?: 'md' | 'lg';
};

type Drag = {
  id: number;
  from: number;
  target: number;
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  slot: number;
  moved: boolean;
};

const LIFT = 'scale(1.08)';
const GLIDE = { duration: 260, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' };
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Board({ tiles, word, onMove, onAnnounce, solved = false, roundKey, label, size = 'md' }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const tileEls = useRef(new Map<number, HTMLButtonElement>());
  const drag = useRef<Drag | null>(null);
  // Where the dropped tile was on screen, so it can glide from there into its new slot.
  const settle = useRef<{ id: number; x: number; y: number } | null>(null);
  const focusAfter = useRef<number | null>(null);
  const lastRound = useRef(roundKey);

  // A new word: forget any pick and put focus back on the first tile.
  if (lastRound.current !== roundKey) {
    lastRound.current = roundKey;
    if (picked !== null) setPicked(null);
    if (focusIndex !== 0) setFocusIndex(0);
  }

  // After the tiles change: drop every inline shift (tiles are now really in place), then glide
  // the dropped tile from where the pointer let go.
  useLayoutEffect(() => {
    tileEls.current.forEach((el) => {
      el.style.transition = 'none';
      el.style.transform = '';
    });
    const frame = requestAnimationFrame(() => tileEls.current.forEach((el) => (el.style.transition = '')));
    const s = settle.current;
    settle.current = null;
    const el = s && tileEls.current.get(s.id);
    if (el && !reducedMotion()) el.animate([{ transform: `translate(${s.x}px, ${s.y}px) ${LIFT}` }, { transform: 'none' }], GLIDE);
    if (focusAfter.current !== null) {
      tileEls.current.get(tiles[focusAfter.current]?.id)?.focus();
      focusAfter.current = null;
    }
    return () => cancelAnimationFrame(frame);
  }, [tiles]);

  // Shift the tiles between the drag origin and the hover slot by one slot, so a gap opens.
  const paintShifts = (d: Drag) => {
    tiles.forEach((t, i) => {
      if (t.id === d.id) return;
      const shift = d.from < i && i <= d.target ? -d.slot : d.target <= i && i < d.from ? d.slot : 0;
      const el = tileEls.current.get(t.id);
      if (el) el.style.transform = shift ? `translateX(${shift}px)` : '';
    });
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    if (solved || event.button !== 0) return;
    // One layout read per drag: the distance between neighbouring tiles.
    const first = tileEls.current.get(tiles[0].id)!.getBoundingClientRect();
    const second = tiles[1] && tileEls.current.get(tiles[1].id)!.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: tiles[index].id,
      from: index,
      target: index,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      dy: 0,
      slot: second ? second.left - first.left : first.width,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== event.pointerId) return;
    d.dx = event.clientX - d.startX;
    // The tile follows the pointer sideways and only hints at vertical movement.
    d.dy = (event.clientY - d.startY) * 0.25;
    if (!d.moved) {
      if (Math.abs(d.dx) < 5 && Math.abs(event.clientY - d.startY) < 5) return;
      d.moved = true;
      setPicked(null);
      setDraggingId(d.id);
    }
    event.currentTarget.style.transform = `translate(${d.dx}px, ${d.dy}px) ${LIFT}`;
    const target = Math.max(0, Math.min(tiles.length - 1, d.from + Math.round(d.dx / d.slot)));
    if (target !== d.target) {
      d.target = target;
      paintShifts(d);
    }
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.pointerId !== event.pointerId) return;
    drag.current = null;
    setDraggingId(null);
    if (!d.moved) {
      if (!cancelled) tap(d.from);
      return;
    }
    const to = cancelled ? d.from : d.target;
    if (to === d.from) {
      // Nothing moves, so the tiles effect won't run: glide back here.
      tileEls.current.forEach((el) => (el.style.transform = ''));
      if (!reducedMotion())
        event.currentTarget.animate([{ transform: `translate(${d.dx}px, ${d.dy}px) ${LIFT}` }, { transform: 'none' }], GLIDE);
      return;
    }
    settle.current = { id: d.id, x: d.dx - (to - d.from) * d.slot, y: d.dy };
    onMove(d.from, to);
  };

  // Tap to pick, tap another slot to drop the picked tile there.
  const tap = (index: number) => {
    if (picked === null) {
      setPicked(index);
      onAnnounce?.(text.picked(tiles[index].char));
    } else {
      setPicked(null);
      if (picked === index) onAnnounce?.(text.putBack);
      else onMove(picked, index);
    }
  };

  const onTileKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tiles.length - 1;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      if (solved) return;
      if (picked === null) {
        setPicked(index);
        onAnnounce?.(text.pickedUp(tiles[index].char));
      } else {
        setPicked(null);
        onAnnounce?.(text.dropped(tiles[index].char, index + 1));
      }
      return;
    }
    if (key === 'Escape' && picked !== null) {
      // Stop here so an open Focus overlay doesn't also close.
      event.stopPropagation();
      setPicked(null);
      onAnnounce?.('Dropped.');
      return;
    }
    const target =
      key === 'ArrowRight' || key === 'ArrowDown'
        ? Math.min(last, index + 1)
        : key === 'ArrowLeft' || key === 'ArrowUp'
          ? Math.max(0, index - 1)
          : key === 'Home'
            ? 0
            : key === 'End'
              ? last
              : null;
    if (target === null) return;
    event.preventDefault();
    if (picked === index && target !== index) {
      // Carry the picked tile; focus and the pick follow it.
      onMove(index, target);
      setPicked(target);
      setFocusIndex(target);
      focusAfter.current = target;
    } else {
      tileEls.current.get(tiles[target].id)?.focus();
    }
  };

  return (
    <div
      role="group"
      aria-label={label ?? text.label(word.length)}
      data-size={size}
      className="role-board flex justify-center gap-[var(--gap)]"
      style={{ ['--n' as string]: word.length }}
    >
      <p className="sr-only">{text.help}</p>
      {tiles.map((tile, i) => {
        const inPlace = tile.char === word[i];
        return (
          <button
            key={`${roundKey}-${tile.id}`}
            ref={(el) => {
              if (el) tileEls.current.set(tile.id, el);
              else tileEls.current.delete(tile.id);
            }}
            type="button"
            data-pinch="off"
            data-state={solved ? 'solved' : picked === i ? 'picked' : inPlace ? 'placed' : 'idle'}
            data-dragging={draggingId === tile.id ? '' : undefined}
            aria-pressed={picked === i}
            aria-label={text.tile(tile.char, i + 1, inPlace)}
            aria-disabled={solved}
            tabIndex={i === focusIndex ? 0 : -1}
            onFocus={() => setFocusIndex(i)}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => endDrag(e, false)}
            onPointerCancel={(e) => endDrag(e, true)}
            onKeyDown={(e) => onTileKey(e, i)}
            className="role-tile"
            style={{ transitionDelay: solved ? `${i * 45}ms` : undefined }}
          >
            {tile.char}
          </button>
        );
      })}
    </div>
  );
}
