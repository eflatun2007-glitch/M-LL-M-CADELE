import React from 'react';
import {
  ANATOLIA_PATH,
  BEYSEHIR_PATH,
  SEA_LABELS,
  THRACE_PATH,
  TUZ_GOLU_PATH,
  VAN_GOLU_PATH,
} from '../data/turkeyMapPaths';
import {
  BattleStop,
  FrontZone,
  HeroStop,
  LevelId,
  RouteStop,
} from '../data/gameData';
import { TurkishFlagSvg } from './TurkishFlagSvg';

interface TurkeyMapStageProps {
  level: LevelId;
  activeHoverId: string | null;
  selectedCardTargetId: string | null;
  onTargetTap: (targetId: string, clientX: number, clientY: number) => void;
  // Level 1
  routeStops: RouteStop[];
  placedRouteIds: Record<string, boolean>;
  // Level 2
  frontZones: FrontZone[];
  placedOccupiers: Record<string, boolean>;
  placedCommanders: Record<string, boolean>;
  level2Phase: 'occupier' | 'commander';
  // Level 3
  heroStops: HeroStop[];
  placedHeroIds: Record<string, boolean>;
  // Level 4
  battleStops: BattleStop[];
  placedBattleIds: Record<string, string>; // slotOrder -> battleId
  placedOutcomes: Record<string, 'win' | 'loss'>;
}

export const TurkeyMapStage: React.FC<TurkeyMapStageProps> = ({
  level,
  activeHoverId,
  selectedCardTargetId,
  onTargetTap,
  routeStops,
  placedRouteIds,
  frontZones,
  placedOccupiers,
  placedCommanders,
  level2Phase,
  heroStops,
  placedHeroIds,
  battleStops,
  placedBattleIds,
  placedOutcomes,
}) => {
  // Build SVG dashed route path for Level 1 connecting 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7
  const routePathD = routeStops
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${s.x} ${s.y}`)
    .join(' ');

  const handleZoneClick = (e: React.MouseEvent | React.PointerEvent, id: string) => {
    e.stopPropagation();
    onTargetTap(id, e.clientX, e.clientY);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center rounded-2xl bg-[#d6ebf7] border-2 border-[#7baed0] shadow-inner overflow-hidden select-none">
      <svg
        viewBox="0 0 1000 490"
        className="w-full h-full max-h-full block"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Etkileşimli Türkiye Haritası"
      >
        <defs>
          <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfe7f5" />
            <stop offset="100%" stopColor="#e2f1fa" />
          </linearGradient>
          <linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdf8ec" />
            <stop offset="100%" stopColor="#f2e6c9" />
          </linearGradient>
          <filter id="landShadow" x="-4%" y="-6%" width="108%" height="114%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#1e3a5f" floodOpacity="0.18" />
          </filter>
          <filter id="pinShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0f172a" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Sea backdrop */}
        <rect x="0" y="0" width="1000" height="490" fill="url(#seaGrad)" />

        {/* Subtle latitude / longitude cartographic grid */}
        <g stroke="#b8d9ec" strokeWidth="1" strokeDasharray="5 7" opacity="0.65">
          <line x1="0" y1="120" x2="1000" y2="120" />
          <line x1="0" y1="245" x2="1000" y2="245" />
          <line x1="0" y1="370" x2="1000" y2="370" />
          <line x1="200" y1="0" x2="200" y2="490" />
          <line x1="400" y1="0" x2="400" y2="490" />
          <line x1="600" y1="0" x2="600" y2="490" />
          <line x1="800" y1="0" x2="800" y2="490" />
        </g>

        {/* Subtle decorative compass rose in bottom-right corner */}
        <g transform="translate(930, 426)" opacity="0.55" pointerEvents="none">
          <circle cx="0" cy="0" r="24" fill="#eef6fc" stroke="#2b5b7a" strokeWidth="1.5" />
          <polygon points="0,-20 4.5,-4 0,0 -4.5,-4" fill="#dc1424" />
          <polygon points="0,20 4.5,4 0,0 -4.5,4" fill="#1e3a5f" />
          <polygon points="-18,0 -4,-3.5 0,0 -4,3.5" fill="#1e3a5f" />
          <polygon points="18,0 4,-3.5 0,0 4,3.5" fill="#1e3a5f" />
          <text x="0" y="-27" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a5f">K</text>
        </g>

        {/* Sea Labels */}
        {SEA_LABELS.map((lbl) => (
          <text
            key={lbl.text}
            x={lbl.x}
            y={lbl.y}
            textAnchor="middle"
            fontSize={lbl.small ? 11 : 15}
            fontWeight="700"
            letterSpacing={lbl.small ? '0.06em' : '0.24em'}
            fill="#477a9b"
            opacity="0.72"
            transform={lbl.rotate ? `rotate(${lbl.rotate} ${lbl.x} ${lbl.y})` : undefined}
            pointerEvents="none"
          >
            {lbl.text}
          </text>
        ))}

        {/* Turkey Landmasses */}
        <g filter="url(#landShadow)">
          <path
            d={THRACE_PATH}
            fill="url(#landGrad)"
            stroke="#2a5876"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d={ANATOLIA_PATH}
            fill="url(#landGrad)"
            stroke="#2a5876"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        </g>

        {/* Inland Lakes */}
        <g fill="#a6d4ed" stroke="#4f89ad" strokeWidth="1.2" pointerEvents="none">
          <path d={TUZ_GOLU_PATH} />
          <path d={VAN_GOLU_PATH} />
          <path d={BEYSEHIR_PATH} />
        </g>

        {/* ==================== LEVEL 1: KURTULUŞ YOLCULUĞU ==================== */}
        {level === 1 && (
          <g>
            {/* Dashed journey route */}
            <path
              d={routePathD}
              fill="none"
              stroke="#0284c7"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="11 10"
              opacity="0.78"
              pointerEvents="none"
            />
            {/* Highlight completed segments */}
            {routeStops.map((stop, idx) => {
              if (idx === 0) return null;
              const prev = routeStops[idx - 1];
              if (placedRouteIds[prev.id] && placedRouteIds[stop.id]) {
                return (
                  <line
                    key={`seg-${stop.id}`}
                    x1={prev.x}
                    y1={prev.y}
                    x2={stop.x}
                    y2={stop.y}
                    stroke="#059669"
                    strokeWidth="5.5"
                    strokeLinecap="round"
                    pointerEvents="none"
                  />
                );
              }
              return null;
            })}

            {/* Route numbered stops */}
            {routeStops.map((stop) => {
              const placed = !!placedRouteIds[stop.id];
              const isHover = activeHoverId === stop.id;
              const isSelectedTarget = !placed && selectedCardTargetId === stop.id;
              return (
                <g
                  key={stop.id}
                  data-drop-id={stop.id}
                  onClick={(e) => !placed && handleZoneClick(e, stop.id)}
                  style={{ cursor: placed ? 'default' : 'pointer' }}
                >
                  {/* Generous invisible hit circle for easy smartboard dropping */}
                  <circle cx={stop.x} cy={stop.y} r="36" fill="transparent" />

                  {/* Hover / Selected visual ring */}
                  {(isHover || isSelectedTarget) && !placed && (
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r="30"
                      fill={isHover ? 'rgba(2, 132, 199, 0.25)' : 'rgba(217, 119, 6, 0.20)'}
                      stroke={isHover ? '#0284c7' : '#d97706'}
                      strokeWidth="3.5"
                      strokeDasharray={isHover ? 'none' : '6 4'}
                    />
                  )}

                  {/* Main numbered node */}
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r={placed ? 22 : 21}
                    fill={placed ? '#059669' : isHover ? '#0369a1' : '#0284c7'}
                    stroke="#ffffff"
                    strokeWidth="4"
                    filter="url(#pinShadow)"
                  />

                  {placed ? (
                    <g pointerEvents="none">
                      <text
                        x={stop.x}
                        y={stop.y + 6}
                        textAnchor="middle"
                        fontSize="18"
                        fontWeight="800"
                        fill="#ffffff"
                      >
                        ✓
                      </text>
                    </g>
                  ) : (
                    <text
                      x={stop.x}
                      y={stop.y + 7}
                      textAnchor="middle"
                      fontSize="20"
                      fontWeight="800"
                      fill="#ffffff"
                      pointerEvents="none"
                    >
                      {stop.order}
                    </text>
                  )}

                  {/* Clean city label */}
                  <g pointerEvents="none">
                    <text
                      x={stop.x + stop.labelOffset.dx}
                      y={stop.y + stop.labelOffset.dy}
                      textAnchor={stop.labelOffset.anchor || 'middle'}
                      fontSize="15"
                      fontWeight="800"
                      fill={placed ? '#065f46' : '#0f172a'}
                      stroke="#fdf8ec"
                      strokeWidth="5"
                      paintOrder="stroke fill"
                    >
                      {placed ? `${stop.order}. ${stop.city}` : `${stop.order}. ${stop.city}`}
                    </text>
                    {placed && (
                      <text
                        x={stop.x + stop.labelOffset.dx}
                        y={stop.y + stop.labelOffset.dy + 16}
                        textAnchor={stop.labelOffset.anchor || 'middle'}
                        fontSize="11.5"
                        fontWeight="700"
                        fill="#047857"
                        stroke="#fdf8ec"
                        strokeWidth="4"
                        paintOrder="stroke fill"
                      >
                        {stop.eventText}
                      </text>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        )}

        {/* ==================== LEVEL 2: CEPHELER, İŞGALCİLER VE KOMUTANLAR ==================== */}
        {level === 2 && (
          <g>
            {frontZones.map((zone) => {
              const hasOccupier = !!placedOccupiers[zone.id];
              const hasCommander = !!placedCommanders[zone.id];
              const isLiberated = zone.requiresCommander
                ? hasCommander
                : hasOccupier && level2Phase === 'commander';
              const isHover = activeHoverId === zone.id;
              const isTargetable =
                (level2Phase === 'occupier' && !hasOccupier) ||
                (level2Phase === 'commander' && zone.requiresCommander && !hasCommander);
              const showHintGlow = isTargetable && selectedCardTargetId === zone.id;

              const fill = isLiberated
                ? 'rgba(5, 150, 105, 0.28)'
                : isHover && isTargetable
                ? 'rgba(220, 38, 38, 0.34)'
                : zone.color;

              const stroke = isLiberated
                ? '#047857'
                : isHover && isTargetable
                ? '#991b1b'
                : zone.borderColor;

              return (
                <g
                  key={zone.id}
                  data-drop-id={zone.id}
                  onClick={(e) => isTargetable && handleZoneClick(e, zone.id)}
                  style={{ cursor: isTargetable ? 'pointer' : 'default' }}
                >
                  <path
                    d={zone.blobPath}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isHover && isTargetable ? 5 : showHintGlow ? 4.5 : 3}
                    strokeDasharray={isLiberated ? 'none' : '10 6'}
                    style={{ transition: 'fill 200ms ease, stroke 200ms ease' }}
                  />

                  {/* Zone Title */}
                  <text
                    x={zone.cx}
                    y={isLiberated ? zone.cy + 30 : hasOccupier ? zone.cy + 26 : zone.cy - 2}
                    textAnchor="middle"
                    fontSize="16.5"
                    fontWeight="800"
                    fill="#0f172a"
                    stroke="#ffffff"
                    strokeWidth="5"
                    paintOrder="stroke fill"
                    pointerEvents="none"
                  >
                    {zone.name}
                  </text>

                  {/* Sub-label or state */}
                  {!hasOccupier && !isLiberated && (
                    <text
                      x={zone.cx}
                      y={zone.cy + 18}
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="700"
                      fill="#1e293b"
                      stroke="#ffffff"
                      strokeWidth="4"
                      paintOrder="stroke fill"
                      pointerEvents="none"
                    >
                      {zone.subLabel}
                    </text>
                  )}

                  {/* Placed Occupier (enemy icon) before liberation */}
                  {hasOccupier && !isLiberated && (
                    <g pointerEvents="none">
                      <g transform={`translate(${zone.cx}, ${zone.cy - 14})`} className="animate-pop-in">
                        <circle cx="0" cy="0" r="22" fill="#fee2e2" stroke="#b91c1c" strokeWidth="3" />
                        <text x="0" y="7" textAnchor="middle" fontSize="22">
                          ⚔️
                        </text>
                      </g>
                      <text
                        x={zone.cx}
                        y={zone.cy + 44}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="800"
                        fill="#991b1b"
                        stroke="#ffffff"
                        strokeWidth="4"
                        paintOrder="stroke fill"
                      >
                        İşgalci: {zone.occupierLabel}
                      </text>
                    </g>
                  )}

                  {/* Liberated Waving Turkish Flag */}
                  {isLiberated && (
                    <g pointerEvents="none" className="animate-pop-in">
                      <TurkishFlagSvg x={zone.cx - 18} y={zone.cy + 6} scale={0.95} animated />
                      <text
                        x={zone.cx}
                        y={zone.cy + 47}
                        textAnchor="middle"
                        fontSize="12.5"
                        fontWeight="800"
                        fill="#065f46"
                        stroke="#ffffff"
                        strokeWidth="4"
                        paintOrder="stroke fill"
                      >
                        {zone.requiresCommander ? zone.commanderLabel : zone.peacefulNote}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* ==================== LEVEL 3: KAHRAMANINI ŞEHRİNE UĞURLA ==================== */}
        {level === 3 && (
          <g>
            {heroStops.map((stop) => {
              const placed = !!placedHeroIds[stop.id];
              const isHover = activeHoverId === stop.id;
              const isSelectedTarget = !placed && selectedCardTargetId === stop.id;
              return (
                <g
                  key={stop.id}
                  data-drop-id={stop.id}
                  onClick={(e) => !placed && handleZoneClick(e, stop.id)}
                  style={{ cursor: placed ? 'default' : 'pointer' }}
                >
                  {/* Large touch target */}
                  <circle cx={stop.x} cy={stop.y} r="36" fill="transparent" />

                  {(isHover || isSelectedTarget) && !placed && (
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r="29"
                      fill={isHover ? 'rgba(5, 150, 105, 0.25)' : 'rgba(217, 119, 6, 0.22)'}
                      stroke={isHover ? '#047857' : '#d97706'}
                      strokeWidth="3.5"
                      strokeDasharray={isHover ? 'none' : '6 4'}
                    />
                  )}

                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r={placed ? 18 : 16}
                    fill={placed ? '#059669' : isHover ? '#047857' : '#dc2626'}
                    stroke="#ffffff"
                    strokeWidth="3.5"
                    filter="url(#pinShadow)"
                  />

                  <text
                    x={stop.x}
                    y={stop.y + 6}
                    textAnchor="middle"
                    fontSize={placed ? 17 : 15}
                    fontWeight="800"
                    fill="#ffffff"
                    pointerEvents="none"
                  >
                    {placed ? '★' : '•'}
                  </text>

                  {/* City label */}
                  <text
                    x={stop.x + stop.labelOffset.dx}
                    y={stop.y + stop.labelOffset.dy}
                    textAnchor={stop.labelOffset.anchor || 'middle'}
                    fontSize="14.5"
                    fontWeight="800"
                    fill={placed ? '#065f46' : '#0f172a'}
                    stroke="#fdf8ec"
                    strokeWidth="5"
                    paintOrder="stroke fill"
                    pointerEvents="none"
                  >
                    {stop.shortCity}
                  </text>

                  {placed && (
                    <text
                      x={stop.x + stop.labelOffset.dx}
                      y={stop.y + stop.labelOffset.dy + 16}
                      textAnchor={stop.labelOffset.anchor || 'middle'}
                      fontSize="12.5"
                      fontWeight="800"
                      fill="#b91c1c"
                      stroke="#ffffff"
                      strokeWidth="4.5"
                      paintOrder="stroke fill"
                      pointerEvents="none"
                    >
                      {stop.heroName}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* ==================== LEVEL 4: BATI CEPHESİ SAVAŞLARI (Harita Göstergesi) ==================== */}
        {level === 4 && (
          <g>
            {/* Subtle highlight of Western Front theater */}
            <path
              d="M 110,180 C 175,148 395,142 435,195 C 455,228 422,284 328,286 C 218,288 118,274 102,226 C 95,204 98,190 110,180 Z"
              fill="rgba(217, 119, 6, 0.16)"
              stroke="#d97706"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              pointerEvents="none"
            />
            {/* Arrow advancing from West toward Ankara */}
            <line
              x1="168"
              y1="226"
              x2="386"
              y2="196"
              stroke="#b45309"
              strokeWidth="4"
              strokeDasharray="9 8"
              pointerEvents="none"
            />
            {/* Ankara landmark star */}
            <g transform="translate(420, 192)" pointerEvents="none">
              <circle cx="0" cy="0" r="14" fill="#dc1424" stroke="#ffffff" strokeWidth="3" />
              <text x="0" y="5" textAnchor="middle" fontSize="13" fill="#ffffff" fontWeight="800">★</text>
              <text x="20" y="5" fontSize="15" fontWeight="800" fill="#991b1b" stroke="#fdf8ec" strokeWidth="4" paintOrder="stroke fill">
                ANKARA
              </text>
            </g>

            {/* 5 battle indicators on map */}
            {battleStops.map((b) => {
              const placedBattleId = placedBattleIds[String(b.order)];
              const outcome = placedOutcomes[String(b.order)];
              const isPlaced = !!placedBattleId;
              const fill = outcome
                ? outcome === 'win'
                  ? '#059669'
                  : '#d97706'
                : isPlaced
                ? '#0284c7'
                : '#ffffff';
              const stroke = outcome ? '#ffffff' : isPlaced ? '#ffffff' : '#b45309';

              return (
                <g key={b.id} pointerEvents="none">
                  <circle
                    cx={b.mapX}
                    cy={b.mapY}
                    r="16"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="3.5"
                    filter="url(#pinShadow)"
                  />
                  <text
                    x={b.mapX}
                    y={b.mapY + 6}
                    textAnchor="middle"
                    fontSize={outcome ? 15 : 15}
                    fontWeight="800"
                    fill={isPlaced || outcome ? '#ffffff' : '#b45309'}
                  >
                    {outcome ? (outcome === 'win' ? '😊' : '😥') : b.order}
                  </text>
                  {isPlaced && (
                    <text
                      x={b.mapX}
                      y={b.order % 2 === 0 ? b.mapY - 22 : b.mapY + 32}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="800"
                      fill="#0f172a"
                      stroke="#fdf8ec"
                      strokeWidth="4"
                      paintOrder="stroke fill"
                    >
                      {b.name}
                    </text>
                  )}
                </g>
              );
            })}
            <text
              x="255"
              y="328"
              textAnchor="middle"
              fontSize="16"
              fontWeight="800"
              fill="#92400e"
              stroke="#fdf8ec"
              strokeWidth="4"
              paintOrder="stroke fill"
              pointerEvents="none"
            >
              Batıdan Ankara&apos;ya 5 Büyük Savaş
            </text>
            <text
              x="255"
              y="350"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#78350f"
              pointerEvents="none"
            >
              (Aşağıdaki büyük duraklara sırayla sürükle)
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
