import { useEffect, useRef, useState } from 'react';

export type AvatarMood = 'idle' | 'happy' | 'curious' | 'wink';

interface AnimatedAvatarProps {
  name: string;
  mood?: AvatarMood;
  statusLabel?: string;
  onGreet?: () => void;
}

export function AnimatedAvatar({
  name,
  mood = 'idle',
  onGreet,
}: AnimatedAvatarProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [localWink, setLocalWink] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  // Smooth spring-interpolated 2.5D rig offsets
  const targetRef = useRef({ ex: 0, ey: 0, hx: 0, hy: 0, rot: 0 });
  const currentRef = useRef({ ex: 0, ey: 0, hx: 0, hy: 0, rot: 0 });

  const earsRef = useRef<SVGGElement | null>(null);
  const facePlaneRef = useRef<SVGGElement | null>(null);
  const featuresPlaneRef = useRef<SVGGElement | null>(null);
  const glassesPlaneRef = useRef<SVGGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);

  const effectiveMood: AvatarMood = localWink
    ? 'wink'
    : isHovering && mood === 'idle'
      ? 'happy'
      : mood;

  // Natural organic blinking loop
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let blinkTimer = 0;
    let openTimer = 0;

    const scheduleBlink = () => {
      const delay = 2400 + Math.random() * 2900;
      blinkTimer = window.setTimeout(() => {
        setIsBlinking(true);
        openTimer = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(openTimer);
    };
  }, []);

  // Global cursor tracking with 2.5D layered depth parallax
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handlePointerMove = (e: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg || reducedMotion) return;

      const rect = svg.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.44;

      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.42, 260);
      const dy = (e.clientY - cy) / Math.max(window.innerHeight * 0.42, 260);

      const clampedX = Math.max(-1, Math.min(1, dx));
      const clampedY = Math.max(-1, Math.min(1, dy));

      targetRef.current = {
        ex: clampedX * 4.4,
        ey: clampedY * 2.5,
        hx: clampedX * 4.5,
        hy: clampedY * 3.0,
        rot: clampedX * 2.4,
      };
    };

    const handlePointerLeave = () => {
      targetRef.current = { ex: 0, ey: 0, hx: 0, hy: 0, rot: 0 };
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId = 0;
    const animate = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      const ease = 0.13;

      cur.ex += (tgt.ex - cur.ex) * ease;
      cur.ey += (tgt.ey - cur.ey) * ease;
      cur.hx += (tgt.hx - cur.hx) * ease;
      cur.hy += (tgt.hy - cur.hy) * ease;
      cur.rot += (tgt.rot - cur.rot) * ease;

      if (earsRef.current) {
        earsRef.current.setAttribute(
          'transform',
          `translate(${(-cur.hx * 0.45).toFixed(2)}, ${(-cur.hy * 0.2).toFixed(2)})`,
        );
      }

      if (facePlaneRef.current) {
        facePlaneRef.current.setAttribute(
          'transform',
          `translate(${(cur.hx * 0.65).toFixed(2)}, ${(cur.hy * 0.65).toFixed(2)}) rotate(${(cur.rot * 0.65).toFixed(2)}, 200, 200)`,
        );
      }

      if (featuresPlaneRef.current) {
        featuresPlaneRef.current.setAttribute(
          'transform',
          `translate(${(cur.hx * 1.1).toFixed(2)}, ${(cur.hy * 0.95).toFixed(2)}) rotate(${cur.rot.toFixed(2)}, 200, 200)`,
        );
      }

      if (glassesPlaneRef.current) {
        glassesPlaneRef.current.setAttribute(
          'transform',
          `translate(${(cur.hx * 1.32).toFixed(2)}, ${(cur.hy * 1.12).toFixed(2)}) rotate(${cur.rot.toFixed(2)}, 200, 200)`,
        );
      }

      const pupilTransform = `translate(${cur.ex.toFixed(2)}, ${cur.ey.toFixed(2)})`;
      if (leftPupilRef.current) {
        leftPupilRef.current.setAttribute('transform', pupilTransform);
      }
      if (rightPupilRef.current) {
        rightPupilRef.current.setAttribute('transform', pupilTransform);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(animate);
    }

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleClick = () => {
    setLocalWink(true);
    window.setTimeout(() => setLocalWink(false), 680);
    onGreet?.();
  };

  const browOffset = effectiveMood === 'happy' || effectiveMood === 'curious' ? -2.4 : 0;
  const isSmilingWide = effectiveMood === 'happy' || effectiveMood === 'wink';
  const leftEyeClosed = isBlinking;
  const rightEyeClosed = isBlinking || effectiveMood === 'wink';

  return (
    <div
      className="avatar-open"
      data-mood={effectiveMood}
      onClick={handleClick}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => setIsHovering(false)}
      role="button"
      tabIndex={0}
      aria-label={`Animated portrait of ${name}. Click to trigger a wink and nod.`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 400 400"
        className="avatar-svg"
        role="img"
        aria-label={`Animated illustration of ${name}`}
      >
        <defs>
          <linearGradient id="sp-skin" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#D59D77" />
            <stop offset="55%" stopColor="#C88D66" />
            <stop offset="100%" stopColor="#B67A54" />
          </linearGradient>

          <linearGradient id="sp-neck" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#945D3E" />
            <stop offset="50%" stopColor="#B87E59" />
            <stop offset="100%" stopColor="#C88D66" />
          </linearGradient>

          <linearGradient id="sp-beard" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#262220" />
            <stop offset="50%" stopColor="#1B1919" />
            <stop offset="100%" stopColor="#131214" />
          </linearGradient>

          <linearGradient id="sp-hair" x1="0.4" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor="#262529" />
            <stop offset="45%" stopColor="#17171B" />
            <stop offset="100%" stopColor="#101013" />
          </linearGradient>

          <linearGradient id="sp-polo-white" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#EAEAE4" />
            <stop offset="100%" stopColor="#D4D4CD" />
          </linearGradient>
          <linearGradient id="sp-polo-mint" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#C8E6CA" />
            <stop offset="100%" stopColor="#B0D6B3" />
          </linearGradient>

          <linearGradient id="sp-glass-sheen" x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
          </linearGradient>

          <radialGradient id="sp-aura" cx="0.5" cy="0.44" r="0.48">
            <stop offset="0%" stopColor="var(--avatar-aura)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--avatar-aura)" stopOpacity="0" />
          </radialGradient>

          <clipPath id="sp-eye-left-clip">
            <ellipse cx="169" cy="176" rx="12.5" ry="7.6" />
          </clipPath>
          <clipPath id="sp-eye-right-clip">
            <ellipse cx="231" cy="176" rx="12.5" ry="7.6" />
          </clipPath>
        </defs>

        {/* Soft ambient halo only (no box, no grid) */}
        <circle cx="200" cy="180" r="180" fill="url(#sp-aura)" />

        {/* Shoulders, Neck & White/Mint Polo */}
        <g className="avatar-torso">
          <path
            d="M170 245 L170 318 Q200 332 230 318 L230 245 Z"
            fill="url(#sp-neck)"
          />

          <path
            d="M52 404 C62 340 105 304 166 292 L200 326 L234 292 C295 304 338 340 348 404 Z"
            fill="url(#sp-polo-white)"
            stroke="#B8B8B0"
            strokeWidth="1.2"
          />

          <path
            d="M61 384 Q200 388 339 384 L348 404 L52 404 Z"
            fill="url(#sp-polo-mint)"
          />

          <path
            d="M189 314 L189 366 Q200 370 211 366 L211 314 Z"
            fill="#DFDFD8"
            stroke="#B8B8B0"
            strokeWidth="1"
          />
          <path d="M188 313 L200 328 L212 313" fill="url(#sp-neck)" />
          <circle cx="200" cy="346" r="3.2" fill="#C9C4B6" stroke="#A6A092" strokeWidth="0.9" />

          <path
            d="M167 288 C154 294 148 312 154 326 L189 315 L172 290 Z"
            fill="url(#sp-polo-mint)"
            stroke="#97BE9B"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M233 288 C246 294 252 312 246 326 L211 315 L228 290 Z"
            fill="url(#sp-polo-mint)"
            stroke="#97BE9B"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>

        {/* Animated Head Rig */}
        <g className={`avatar-head-bob ${localWink ? 'is-nodding' : ''}`}>
          {/* Ears Plane */}
          <g ref={earsRef}>
            <path
              d="M134 174 C121 174 120 197 128 208 C132 213 136 211 138 205 Z"
              fill="#BA7F59"
              stroke="#966041"
              strokeWidth="1"
            />
            <path
              d="M128 184 Q127 195 133 200"
              fill="none"
              stroke="#8F593B"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M266 174 C279 174 280 197 272 208 C268 213 264 211 262 205 Z"
              fill="#BA7F59"
              stroke="#966041"
              strokeWidth="1"
            />
            <path
              d="M272 184 Q273 195 267 200"
              fill="none"
              stroke="#8F593B"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>

          {/* Face & Hair Base Plane */}
          <g ref={facePlaneRef}>
            <path
              d="M135 162 C133 114 156 76 200 76 C244 76 267 114 265 162 Z"
              fill="#121215"
            />

            <path
              d="M137 154 C136 116 160 98 200 98 C240 98 264 116 263 154 L262 195 C260 233 234 265 200 267 C166 265 140 233 138 195 Z"
              fill="url(#sp-skin)"
            />

            <ellipse cx="200" cy="134" rx="34" ry="12" fill="#DEAA85" opacity="0.24" />
            <ellipse cx="158" cy="198" rx="14" ry="8" fill="#BD7A56" opacity="0.22" />
            <ellipse cx="242" cy="198" rx="14" ry="8" fill="#BD7A56" opacity="0.22" />

            <path
              d="M137 180 C139 228 164 267 200 269 C236 267 261 228 263 180 L259 183 C256 206 247 220 235 225 C224 214 214 211 200 211 C186 211 176 214 165 225 C153 220 144 206 141 183 Z"
              fill="url(#sp-beard)"
            />
            <path
              d="M174 226 Q186 222 193 234 L192 252 Q178 248 174 226 Z"
              fill="url(#sp-skin)"
              opacity="0.92"
            />
            <path
              d="M226 226 Q214 222 207 234 L208 252 Q222 248 226 226 Z"
              fill="url(#sp-skin)"
              opacity="0.92"
            />
            <path
              d="M193 243 Q200 247 207 243 L205 259 Q200 261 195 259 Z"
              fill="#181719"
            />

            <path
              d="M135 162 C134 116 154 78 200 78 C246 78 266 116 265 162 C262 146 257 128 248 122 C234 116 216 114 200 115 C184 114 166 116 152 122 C143 128 138 146 135 162 Z"
              fill="url(#sp-hair)"
            />
            <path
              d="M158 96 Q200 84 242 96"
              fill="none"
              stroke="#303038"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M170 105 Q202 98 232 105"
              fill="none"
              stroke="#292930"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.45"
            />
          </g>

          {/* Facial Features Plane */}
          <g ref={featuresPlaneRef}>
            <path
              d="M167 205 Q162 218 168 229"
              fill="none"
              stroke="#9C6444"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.55"
            />
            <path
              d="M233 205 Q238 218 232 229"
              fill="none"
              stroke="#9C6444"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.55"
            />

            <path
              d="M172 222 C180 212 192 211 200 214 C208 211 220 212 228 222 C219 218 209 217 200 219 C191 217 181 218 172 222 Z"
              fill="#18171A"
            />

            {isSmilingWide ? (
              <g>
                <path
                  d="M178 224 Q200 245 222 224 Q200 227 178 224 Z"
                  fill="#F7F5F0"
                  stroke="#693627"
                  strokeWidth="1.2"
                />
                <path
                  d="M180 225 Q200 247 220 225"
                  fill="none"
                  stroke="#864A37"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g>
                <path
                  d="M180 224 Q200 240 220 224 Q200 226 180 224 Z"
                  fill="#F5F3EE"
                  stroke="#753F2F"
                  strokeWidth="1.1"
                />
                <path
                  d="M183 226 Q200 241 217 226"
                  fill="none"
                  stroke="#8E523D"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </g>
            )}

            <path
              d="M200 168 L198 192"
              fill="none"
              stroke="#A86F4D"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.65"
            />
            <path
              d="M188 197 Q193 203 200 202 Q207 203 212 197"
              fill="none"
              stroke="#8F573B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M186 195 Q187 190 191 192"
              fill="none"
              stroke="#9E6547"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.7"
            />
            <path
              d="M214 195 Q213 190 209 192"
              fill="none"
              stroke="#9E6547"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.7"
            />

            <g>
              <g>
                <ellipse cx="169" cy="176" rx="12.5" ry="7.6" fill="#F8F6F2" />
                <g clipPath="url(#sp-eye-left-clip)">
                  <g ref={leftPupilRef}>
                    <circle cx="169" cy="176" r="5.9" fill="#2A1C15" />
                    <circle cx="169" cy="176" r="3.1" fill="#0B0B0D" />
                    <circle cx="171.2" cy="173.8" r="1.6" fill="#FFFFFF" />
                    <circle cx="167.2" cy="178" r="0.75" fill="#FFFFFF" opacity="0.75" />
                  </g>
                </g>
                {leftEyeClosed ? (
                  <>
                    <ellipse cx="169" cy="176" rx="13.2" ry="8.2" fill="#C88D66" />
                    <path
                      d="M156 177 Q169 182 182 177"
                      fill="none"
                      stroke="#251A14"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M156 175 Q169 167 182 175"
                      fill="none"
                      stroke="#251A14"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {isSmilingWide && (
                      <path
                        d="M158 183 Q169 180 180 183"
                        fill="none"
                        stroke="#9E6547"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        opacity="0.6"
                      />
                    )}
                  </>
                )}
              </g>

              <g>
                <ellipse cx="231" cy="176" rx="12.5" ry="7.6" fill="#F8F6F2" />
                <g clipPath="url(#sp-eye-right-clip)">
                  <g ref={rightPupilRef}>
                    <circle cx="231" cy="176" r="5.9" fill="#2A1C15" />
                    <circle cx="231" cy="176" r="3.1" fill="#0B0B0D" />
                    <circle cx="233.2" cy="173.8" r="1.6" fill="#FFFFFF" />
                    <circle cx="229.2" cy="178" r="0.75" fill="#FFFFFF" opacity="0.75" />
                  </g>
                </g>
                {rightEyeClosed ? (
                  <>
                    <ellipse cx="231" cy="176" rx="13.2" ry="8.2" fill="#C88D66" />
                    <path
                      d={
                        effectiveMood === 'wink' && !isBlinking
                          ? 'M218 178 Q231 170 244 178'
                          : 'M218 177 Q231 182 244 177'
                      }
                      fill="none"
                      stroke="#251A14"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d="M218 175 Q231 167 244 175"
                      fill="none"
                      stroke="#251A14"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    {isSmilingWide && (
                      <path
                        d="M220 183 Q231 180 242 183"
                        fill="none"
                        stroke="#9E6547"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        opacity="0.6"
                      />
                    )}
                  </>
                )}
              </g>
            </g>

            <g
              transform={`translate(0, ${browOffset})`}
              style={{ transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              <path
                d="M150 154 Q169 148 188 154"
                fill="none"
                stroke="#18171A"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
              <path
                d="M212 154 Q231 148 250 154"
                fill="none"
                stroke="#18171A"
                strokeWidth="4.6"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Signature Double-Bridge Eyeglasses Plane */}
          <g ref={glassesPlaneRef}>
            <line
              x1="133"
              y1="166"
              x2="142"
              y2="166"
              stroke="#7A4E34"
              strokeWidth="3.8"
              strokeLinecap="round"
            />
            <line
              x1="258"
              y1="166"
              x2="267"
              y2="166"
              stroke="#7A4E34"
              strokeWidth="3.8"
              strokeLinecap="round"
            />

            <path
              d="M142 159 L191 159 C193 159 194 161 194 164 L193 181 C192 191 182 197 167 197 C152 197 143 190 142 179 L141 163 C141 160 141.5 159 142 159 Z"
              fill="url(#sp-glass-sheen)"
              stroke="#111214"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />

            <path
              d="M209 159 L258 159 C258.5 159 259 160 259 163 L258 179 C257 190 248 197 233 197 C218 197 208 191 207 181 L206 164 C206 161 207 159 209 159 Z"
              fill="url(#sp-glass-sheen)"
              stroke="#111214"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />

            <line
              x1="142"
              y1="159"
              x2="258"
              y2="159"
              stroke="#111214"
              strokeWidth="4.2"
              strokeLinecap="round"
            />

            <path
              d="M194 171 Q200 167 206 171"
              fill="none"
              stroke="#111214"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}
