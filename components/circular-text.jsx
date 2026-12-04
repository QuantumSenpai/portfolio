'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cancelFrame, frame, motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { useMotionPaused } from './motion-settings';
import './circular-text.css';

// React Bits Circular Text, with the portfolio's pause setting and visibility handling.
const HOVER_SPEED = { slowDown: 0.5, speedUp: 4, pause: 0, goBonkers: 20 };
const MAX_FLING = 1440;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function CircularText({
  text = '', spinDuration = 20, onHover = 'speedUp', direction = 'clockwise',
  size = 200, fontSize = 24, fontWeight = 900, letterSpacing = 0, color,
  startAngle = 0, fill = true, repeat = 1, ring = false, ringColor,
  tilt = 0, hoverTilt = 0, draggable = false, children, className = '',
}) {
  const root = useRef(null);
  const glyphRefs = useRef([]);
  const [advances, setAdvances] = useState(null);
  const [dragging, setDragging] = useState(false);
  const paused = useMotionPaused();
  const reduced = useReducedMotion() || paused;
  const state = useRef({ pointer: null, hovering: false, angle: null, cruise: 0, fling: 0, travel: 0, samples: [] });
  const rotation = useMotionValue(0);
  const speed = useSpring(1, { stiffness: 60, damping: 18 });
  const scale = useSpring(1, { stiffness: 300, damping: 20 });
  const tiltX = useSpring(0, { stiffness: 150, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 150, damping: 18 });
  const glyphs = useMemo(() => Array.from(text), [text]);
  const copies = Math.max(1, Math.round(repeat) || 1);
  const letters = useMemo(() => Array.from({ length: copies }, () => glyphs).flat(), [glyphs, copies]);

  const angles = useMemo(() => {
    if (!letters.length) return [];
    if (fill) return letters.map((_, index) => startAngle + 360 * index / letters.length);
    const degrees = 180 / (Math.PI * Math.max(size / 2 - fontSize * 0.6, 1));
    const spans = glyphs.map((glyph, index) => {
      const width = advances?.[index] || fontSize * (glyph === ' ' ? 0.3 : 0.6);
      return Math.max(0, width + letterSpacing * fontSize) * degrees;
    });
    const used = spans.reduce((sum, arc) => sum + arc, 0) * copies;
    const fit = used > 360 ? 360 / used : 1;
    return Array.from({ length: copies }, (_, copy) => {
      let start = startAngle + 360 * copy / copies - spans[0] * fit / 2;
      return spans.map(span => {
        const center = start + span * fit / 2;
        start += span * fit;
        return center;
      });
    }).flat();
  }, [letters, fill, glyphs, copies, startAngle, size, fontSize, letterSpacing, advances]);

  useLayoutEffect(() => {
    if (fill) return;
    let live = true;
    function measure() {
      if (live) setAdvances(glyphs.map((_, i) => glyphRefs.current[i]?.offsetWidth ?? 0));
    }
    measure();
    document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [fill, glyphs, fontSize, fontWeight]);

  useEffect(() => {
    const node = root.current;
    const current = state.current;
    current.cruise = spinDuration > 0 ? 360 / spinDuration * (direction === 'counterclockwise' ? -1 : 1) : 0;
    if (!node || reduced) {
      current.fling = 0;
      tiltX.jump(0);
      tiltY.jump(0);
      scale.jump(1);
      return;
    }

    let visible = false;
    let running = false;
    function spin({ delta }) {
      if (current.pointer !== null) return;
      const elapsed = Math.min(delta, 60) / 1000;
      current.fling *= Math.exp(-elapsed / .7);
      if (Math.abs(current.fling) < 1) current.fling = 0;
      const velocity = current.cruise * speed.get() + current.fling;
      if (velocity) rotation.set((rotation.get() + velocity * elapsed) % 360);
    }
    function sync() {
      const next = visible && !document.hidden;
      if (next === running) return;
      running = next;
      if (running) frame.update(spin, true);
      else cancelFrame(spin);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      observer.disconnect();
      cancelFrame(spin);
    };
  }, [spinDuration, direction, reduced, rotation, speed, scale, tiltX, tiltY]);

  function scaleForPointer() {
    const current = state.current;
    scale.set((current.hovering && onHover === 'goBonkers' && !reduced ? .8 : 1) * (current.pointer !== null ? .96 : 1));
  }

  function pointerAngle(event, bounds) {
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    return Math.hypot(x, y) < bounds.width * .06 ? null : Math.atan2(y, x) * 180 / Math.PI;
  }

  function enter(event) {
    if (reduced || event.pointerType === 'touch') return;
    state.current.hovering = true;
    speed.set(HOVER_SPEED[onHover] ?? 1);
    scaleForPointer();
  }

  function leave() {
    state.current.hovering = false;
    speed.set(1);
    tiltX.set(0);
    tiltY.set(0);
    if (!reduced) scaleForPointer();
  }

  function move(event) {
    if (reduced) return;
    const current = state.current;
    const isDragging = current.pointer === event.pointerId;
    const canTilt = hoverTilt && event.pointerType !== 'touch';
    if (!isDragging && !canTilt) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (isDragging) {
      const angle = pointerAngle(event, bounds);
      if (angle !== null && current.angle !== null) {
        const delta = (angle - current.angle + 540) % 360 - 180;
        current.travel += delta;
        rotation.set((rotation.get() + delta) % 360);
        current.samples.push([event.timeStamp, current.travel]);
        while (current.samples.length > 2 && event.timeStamp - current.samples[0][0] > 100) current.samples.shift();
      }
      current.angle = angle;
    }
    if (canTilt) {
      const x = clamp(2 * (event.clientX - bounds.left) / bounds.width - 1, -1, 1);
      const y = clamp(2 * (event.clientY - bounds.top) / bounds.height - 1, -1, 1);
      tiltX.set(-y * hoverTilt);
      tiltY.set(x * hoverTilt);
    }
  }

  function down(event) {
    const current = state.current;
    if (!draggable || reduced || !event.isPrimary || event.button !== 0 || current.pointer !== null) return;
    current.pointer = event.pointerId;
    current.fling = 0;
    current.angle = pointerAngle(event, event.currentTarget.getBoundingClientRect());
    current.travel = 0;
    current.samples = [[event.timeStamp, 0]];
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    scaleForPointer();
  }

  function up(event) {
    const current = state.current;
    if (current.pointer !== event.pointerId) return;
    current.pointer = null;
    setDragging(false);
    if (!reduced) scaleForPointer();
    const [earliest, startTravel] = current.samples[0];
    const [latest] = current.samples.at(-1);
    const elapsed = event.timeStamp - earliest;
    const velocity = event.type === 'pointerup' && !reduced && elapsed > 0 && event.timeStamp - latest < 80
      ? (current.travel - startTravel) * 1000 / elapsed : 0;
    current.fling = velocity ? clamp(velocity, -MAX_FLING, MAX_FLING) - current.cruise * speed.get() : 0;
  }

  return (
    <div ref={root} className={`circular-text ${className}`} data-dragging={dragging || undefined}
      data-draggable={draggable && !reduced || undefined}
      style={{ width: size, height: size, fontSize, fontWeight, color, perspective: size * 2.5 }}
      onPointerEnter={enter} onPointerLeave={leave} onPointerMove={move}
      onPointerDown={down} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
      <motion.div className="circular-text__tilt" style={{ rotateX: tiltX, rotateY: tiltY, scale }}>
        <div className="circular-text__plane" style={{ transform: tilt ? `rotateX(${tilt}deg)` : undefined }}>
          {ring && <span className="circular-text__line" aria-hidden="true" style={{ borderColor: ringColor }} />}
          <motion.div className="circular-text__ring" role="img" aria-label={text} style={{ rotate: rotation }}>
            {letters.map((letter, index) => (
              <span key={index} aria-hidden="true" className="circular-text__letter" style={{ transform: `rotate(${angles[index]}deg)` }}>
                <span ref={index < glyphs.length ? node => { glyphRefs.current[index] = node; } : undefined}>{letter}</span>
              </span>
            ))}
          </motion.div>
        </div>
        {children && <div className="circular-text__center">{children}</div>}
      </motion.div>
    </div>
  );
}
