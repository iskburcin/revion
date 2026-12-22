import type { DrawingId } from '@zarf/schemas';
import { Board, Listener, Pipe, Resilient, Solid, Source, Spring, Waves, type CalloutPoint, type DrawingBody } from './drawing-kit';

/**
 * The technical sections of brief §6.4 (ADR-0025), all on a 400 × 280 sheet. `callouts`
 * follow the order of `drawing.parts` in `@zarf/content` (unit-tested). They show how a
 * system works, not a construction detail to build from; no dimensions on purpose.
 * TODO(abi): technical approval of every section.
 */
export const SHEET = { width: 400, height: 280 } as const;

interface DrawingSpec {
  readonly callouts: readonly CalloutPoint[];
  readonly body: DrawingBody;
}

export const DRAWINGS: Record<DrawingId, DrawingSpec> = {
  'mass-spring-mass': {
    callouts: [
      { at: [52, 62], to: [100, 84] },
      { at: [212, 62], to: [143, 84] },
      { at: [52, 214], to: [124, 196] },
      { at: [212, 122], to: [160, 134] },
      { at: [212, 214], to: [157, 247] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={10} w={240} h={20} f={f} />
        <Solid x={10} y={250} w={240} h={20} f={f} />
        {/* two leaves on separate strips, no shared stud */}
        <Board x={95} y={35} w={6} h={210} />
        <Board x={103} y={35} w={6} h={210} />
        <Board x={149} y={35} w={6} h={210} />
        <Board x={157} y={35} w={6} h={210} />
        <rect x="111" y="35" width="26" height="210" fill={f.wool} />
        {[93, 147].map((x) => (
          <g key={x}>
            <Resilient x={x} y={30} w={18} h={4} />
            <Resilient x={x} y={246} w={18} h={4} />
          </g>
        ))}
        <Waves x={42} y={140} />
        <Waves x={182} y={166} count={2} faint />
        {/* the same system as a model: mass, spring, mass */}
        <Board x={278} y={112} w={16} h={56} />
        <g transform="rotate(-90 294 140)">
          <Spring x={294} y1={140} y2={204} turns={4} width={10} />
        </g>
        <Board x={358} y={112} w={16} h={56} />
        <g className="fill-accent" fontSize="15" fontWeight="600" textAnchor="middle">
          <text x="286" y="190">1</text>
          <text x="326" y="190">2</text>
          <text x="366" y="190">4</text>
        </g>
      </>
    ),
  },

  'decoupled-frame': {
    callouts: [
      { at: [50, 74], to: [106, 90] },
      { at: [274, 74], to: [165, 100] },
      { at: [274, 226], to: [184, 247] },
      { at: [50, 176], to: [133, 141] },
      { at: [274, 150], to: [201, 150] },
    ],
    body: (f) => (
      <>
        <Solid x={80} y={10} w={250} h={20} f={f} />
        <Solid x={80} y={250} w={250} h={20} f={f} />
        <Solid x={90} y={30} w={36} h={220} f={f} />
        {/* frame: tracks and stud, clear of the wall */}
        <Resilient x={141} y={30} w={46} h={5} />
        <Resilient x={141} y={245} w={46} h={5} />
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="142" y="35" width="44" height="9" />
          <rect x="142" y="236" width="44" height="9" />
          <line x1="142" y1="44" x2="142" y2="236" />
          <line x1="186" y1="44" x2="186" y2="236" />
        </g>
        <rect x="144" y="46" width="40" height="188" fill={f.wool} />
        {/* resilient bracket: elastomer between two separate plates */}
        <g stroke="currentColor" strokeWidth="2">
          <line x1="127" y1="128" x2="127" y2="154" />
          <line x1="139" y1="128" x2="139" y2="154" />
        </g>
        <Resilient x={128.5} y={132} w={9} h={18} />
        {/* boards stop short of the slabs; sealant closes the joint */}
        <Board x={188} y={37} w={7} h={206} />
        <Board x={197} y={37} w={7} h={206} />
        <Resilient x={189} y={30} w={15} h={6} />
        <Resilient x={189} y={244} w={15} h={6} />
      </>
    ),
  },

  'wool-barrier': {
    callouts: [
      { at: [34, 60], to: [86, 74] },
      { at: [262, 48], to: [166, 68] },
      { at: [298, 92], to: [207, 104] },
      { at: [326, 140], to: [220, 150] },
      { at: [334, 192], to: [234, 200] },
    ],
    body: (f) => (
      <>
        <Solid x={50} y={246} w={300} h={22} f={f} />
        <Solid x={60} y={16} w={60} h={230} f={f} />
        {/* cavity with wool; the frame edges behind it are dashed */}
        <rect x="128" y="48" width="70" height="192" fill={f.wool} />
        <g stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 4" opacity="0.7">
          <line x1="128" y1="48" x2="128" y2="240" />
          <line x1="198" y1="48" x2="198" y2="240" />
        </g>
        <Resilient x={126} y={241} w={74} h={5} />
        <rect x="200" y="82" width="14" height="158" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {/* barrier: two sheets with an overlapped, taped joint */}
        <Board x={215} y={114} w={4.5} h={70} />
        <Board x={219.5} y={166} w={4.5} h={74} />
        <line x1="222.5" y1="156" x2="222.5" y2="165" className="stroke-accent" strokeWidth="3" />
        <rect x="225" y="176" width="14" height="64" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <Resilient x={201} y={241} w={38} h={5} />
      </>
    ),
  },

  'floating-floor': {
    callouts: [
      { at: [334, 86], to: [324, 154] },
      { at: [186, 86], to: [176, 178] },
      { at: [334, 262], to: [320, 190] },
      { at: [128, 60], to: [84, 142] },
      { at: [150, 262], to: [160, 222] },
    ],
    body: (f) => (
      <>
        <Solid x={40} y={20} w={40} h={222} f={f} />
        <Solid x={80} y={201} w={304} h={41} f={f} />
        <rect x="89" y="180" width="295" height="20" fill={f.resilient} className="stroke-accent" strokeWidth="1.2" />
        {/* separating sheet turned up behind the strip */}
        <path d="M91 128 V178 H384" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 3" />
        <rect x="93" y="139" width="291" height="37" fill={f.screed} stroke="currentColor" strokeWidth="1.2" />
        <Board x={93} y={128} w={291} h={10} />
        <Resilient x={81} y={124} w={7} h={76} />
        {/* skirting fixed to the wall, clear of the floor */}
        <rect x="81" y="88" width="9" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M250 62 V120" fill="none" stroke="currentColor" strokeWidth="2" markerEnd={f.arrow} />
        <g fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.7">
          <path d="M234 112 q-6 6 -4 12" />
          <path d="M266 112 q6 6 4 12" />
        </g>
      </>
    ),
  },

  'spring-base': {
    callouts: [
      { at: [306, 118], to: [226, 130] },
      { at: [40, 156], to: [90, 176] },
      { at: [318, 178], to: [262, 210] },
      { at: [52, 92], to: [112, 82] },
      { at: [364, 200], to: [352, 246] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={8} w={380} h={14} f={f} />
        <Solid x={10} y={237} w={380} h={30} f={f} />
        <Solid x={76} y={164} w={198} h={24} f={f} />
        {[94, 175, 256].map((x) => (
          <g key={x}>
            <Spring x={x} y1={188} y2={229} turns={4} />
            <Resilient x={x - 12} y={230} w={24} h={6} />
          </g>
        ))}
        {/* discharge line: pump, flexible connector, pipe on a resilient hanger */}
        <Pipe d="M120 112 V94" width={14} />
        <Pipe d="M120 72 V52 H390" width={14} />
        <path d="M113 94 l-5 -4 l5 -4 l-5 -4 l5 -4 l-5 -4 l5 -2 M127 94 l5 -4 l-5 -4 l5 -4 l-5 -4 l5 -4 l-5 -2" fill="none" className="stroke-accent" strokeWidth="2" />
        <line x1="300" y1="22" x2="300" y2="26" stroke="currentColor" strokeWidth="1.5" />
        <Spring x={300} y1={26} y2={44} turns={3} width={5} />
        {/* pump and motor on one base */}
        <g fill="none" stroke="currentColor" strokeWidth="1.75">
          <circle cx="120" cy="134" r="22" />
          <circle cx="120" cy="134" r="8" />
          <path d="M108 153 L104 164 H136 L132 153" />
          <line x1="142" y1="134" x2="158" y2="134" strokeWidth="4" />
          <rect x="158" y="112" width="80" height="44" rx="3" />
          <path d="M172 112 V156 M184 112 V156 M196 112 V156 M208 112 V156 M220 112 V156" strokeWidth="1" opacity="0.6" />
          <path d="M166 156 V164 M230 156 V164" strokeWidth="5" />
        </g>
      </>
    ),
  },

  'pipe-hangers': {
    callouts: [
      { at: [128, 78], to: [84, 78] },
      { at: [34, 222], to: [66, 188] },
      { at: [160, 232], to: [160, 199] },
      { at: [262, 232], to: [300, 188] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={10} w={380} h={24} f={f} />
        {/* wall with an oversized opening */}
        <Solid x={298} y={34} w={36} h={112} f={f} />
        <Solid x={298} y={190} w={36} h={78} f={f} />
        <Resilient x={294} y={147} w={44} h={8} />
        <Resilient x={294} y={181} w={44} h={8} />
        <g stroke="currentColor" strokeWidth="1.75">
          <line x1="10" y1="156" x2="390" y2="156" />
          <line x1="10" y1="180" x2="390" y2="180" />
          <line x1="10" y1="168" x2="390" y2="168" strokeWidth="0.75" strokeDasharray="14 4 3 4" opacity="0.6" />
        </g>
        {/* lagging: absorbent layer under a heavy skin */}
        <rect x="108" y="142" width="104" height="13" fill={f.wool} />
        <rect x="108" y="181" width="104" height="13" fill={f.wool} />
        <g stroke="currentColor" strokeWidth="3.5">
          <line x1="106" y1="140" x2="214" y2="140" />
          <line x1="106" y1="196" x2="214" y2="196" />
        </g>
        {[70, 250].map((x) => (
          <g key={x}>
            <g stroke="currentColor" strokeWidth="2">
              <line x1={x} y1="34" x2={x} y2="58" />
              <line x1={x} y1="98" x2={x} y2="150" />
            </g>
            <rect x={x - 13} y="58" width="26" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <Spring x={x} y1={62} y2={96} turns={3} />
            {/* clamp around an elastomer liner */}
            <Resilient x={x - 9} y={151} w={18} h={5} />
            <Resilient x={x - 9} y={180} w={18} h={5} />
            <g fill="none" stroke="currentColor" strokeWidth="2">
              <path d={`M${x - 10} 156 V149 H${x + 10} V156`} />
              <path d={`M${x - 10} 180 V187 H${x + 10} V180`} />
            </g>
          </g>
        ))}
      </>
    ),
  },

  'enclosure-silencer': {
    callouts: [
      { at: [50, 74], to: [92, 100] },
      { at: [36, 150], to: [52, 184] },
      { at: [344, 38], to: [340, 74] },
      { at: [352, 160], to: [246, 168] },
      { at: [352, 208], to: [304, 235] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={239} w={380} h={28} f={f} />
        {/* lining first, then the outer skin, open at the two silencers */}
        <path d="M100 178 V68 H300 M300 122 V232 M100 224 V232" fill="none" stroke={f.wool} strokeWidth="14" />
        <g fill="none" stroke="currentColor">
          <path d="M91 178 V59 H309 V72 M309 118 V233 M91 224 V233" strokeWidth="4" />
          <path d="M108 178 V76 H292 M292 122 V233 M108 224 V233" strokeWidth="1.2" strokeDasharray="3 3" />
        </g>
        <Resilient x={87} y={233} w={24} h={6} />
        <Resilient x={289} y={233} w={24} h={6} />
        {/* silencers: absorbent splitters with clear air ways */}
        {(
          [
            [30, 178],
            [309, 72],
          ] as const
        ).map(([x, y]) => (
          <g key={x}>
            <rect x={x} y={y} width="61" height="46" fill="none" stroke="currentColor" strokeWidth="2" />
            {[0, 18, 36].map((dy) => (
              <rect key={dy} x={x + 6} y={y + 1 + dy} width="44" height="8" fill={f.wool} stroke="currentColor" strokeWidth="0.9" />
            ))}
          </g>
        ))}
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 192 H124" markerEnd={f.arrow} />
          <path d="M12 210 H124" markerEnd={f.arrow} />
          <path d="M262 122 Q272 86 300 86 H388" markerEnd={f.arrow} />
          <path d="M300 104 H388" markerEnd={f.arrow} />
        </g>
        {/* fan in the outlet */}
        <circle cx="284" cy="95" r="10" className="fill-bg" stroke="currentColor" strokeWidth="1.5" />
        <path d="M277 88 L291 102 M291 88 L277 102" stroke="currentColor" strokeWidth="1.5" />
        {/* machine on its own isolators */}
        <g fill="none" stroke="currentColor" strokeWidth="1.75">
          <rect x="150" y="138" width="98" height="58" rx="3" />
          <circle cx="178" cy="167" r="15" />
          <path d="M210 152 H236 M210 163 H236 M210 174 H236" />
          <rect x="140" y="196" width="118" height="10" fill={f.hatch} />
        </g>
        {[154, 244].map((x) => (
          <g key={x}>
            <Spring x={x} y1={206} y2={233} turns={3} />
            <Resilient x={x - 10} y={234} w={20} h={5} />
          </g>
        ))}
      </>
    ),
  },

  'flanking-paths': {
    callouts: [
      { at: [268, 108], to: [246, 138] },
      { at: [322, 72], to: [264, 32] },
      { at: [322, 206], to: [264, 246] },
      { at: [144, 196], to: [176, 230] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={20} w={380} h={22} f={f} />
        <Solid x={10} y={236} w={380} h={22} f={f} />
        <Solid x={10} y={42} w={14} h={194} f={f} />
        <Solid x={376} y={42} w={14} h={194} f={f} />
        {/* shared wall with a lining; a gap is left at the foot */}
        <Solid x={184} y={42} w={18} h={182} f={f} />
        <rect x="204" y="46" width="14" height="178" fill={f.wool} />
        <Board x={219} y={46} w={6} h={178} />
        <Source x={40} y={140} />
        <Waves x={72} y={140} />
        <Listener x={336} y={136} />
        {/* direct path in ink, bypasses in accent */}
        <path d="M116 140 H184" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M184 140 H228" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d="M228 140 H296" fill="none" stroke="currentColor" strokeWidth="1.25" markerEnd={f.arrow} />
        <g fill="none" className="stroke-accent" strokeWidth="2" strokeDasharray="7 4">
          <path d="M112 108 Q128 32 156 32 H262 Q290 32 304 96" markerEnd={f.arrowAccent} />
          <path d="M112 172 Q128 246 156 246 H262 Q290 246 304 184" markerEnd={f.arrowAccent} />
          <path d="M120 186 Q134 230 168 230 H266" markerEnd={f.arrowAccent} />
        </g>
      </>
    ),
  },

  'resilient-ceiling': {
    callouts: [
      { at: [344, 24], to: [334, 66] },
      { at: [146, 104], to: [118, 98] },
      { at: [172, 226], to: [180, 132] },
      { at: [286, 226], to: [286, 171] },
      { at: [84, 226], to: [49, 168] },
    ],
    body: (f) => (
      <>
        <Solid x={10} y={46} w={380} h={32} f={f} />
        <Solid x={10} y={78} w={34} h={190} f={f} />
        <rect x="54" y="114" width="336" height="32" fill={f.wool} />
        {[110, 210, 310].map((x) => (
          <g key={x}>
            <g stroke="currentColor" strokeWidth="2">
              <line x1={x} y1="78" x2={x} y2="89" />
              <line x1={x} y1="107" x2={x} y2="148" />
            </g>
            <Resilient x={x - 8} y={89} w={16} h={18} />
          </g>
        ))}
        <rect x="56" y="148" width="334" height="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <Board x={53} y={158} w={337} h={7} />
        <Board x={53} y={167} w={337} h={7} />
        <Resilient x={45} y={156} w={7} h={19} />
        <path d="M210 6 V38" fill="none" stroke="currentColor" strokeWidth="2" markerEnd={f.arrow} />
      </>
    ),
  },

  'box-in-box': {
    callouts: [
      { at: [98, 172], to: [28, 190] },
      { at: [166, 176], to: [166, 220] },
      { at: [274, 116], to: [323, 124] },
      { at: [226, 108], to: [226, 66] },
      { at: [274, 176], to: [323, 184] },
      { at: [160, 128], to: [106, 100] },
    ],
    body: (f) => (
      <>
        {/* main structure, open at the duct and the door */}
        <Solid x={20} y={14} w={360} h={18} f={f} />
        <Solid x={20} y={248} w={360} h={18} f={f} />
        <Solid x={20} y={32} w={16} h={58} f={f} />
        <Solid x={20} y={112} w={16} h={136} f={f} />
        <Solid x={364} y={32} w={16} h={116} f={f} />
        {/* inner floor on resilient bearings; nothing else touches the outer shell */}
        <Solid x={54} y={213} w={276} h={16} f={f} />
        {[72, 132, 192, 252, 312].map((x) => (
          <Resilient key={x} x={x - 8} y={230} w={16} h={17} />
        ))}
        <rect x="40" y="38" width="12" height="50" fill={f.wool} />
        <rect x="40" y="114" width="12" height="96" fill={f.wool} />
        <rect x="54" y="38" width="276" height="18" fill={f.wool} />
        <rect x="333" y="38" width="28" height="106" fill={f.wool} />
        <Board x={54} y={60} w={276} h={11} />
        <Board x={54} y={71} w={11} h={19} />
        <Board x={54} y={112} w={11} h={100} />
        <Board x={319} y={71} w={11} h={77} />
        {/* two doors in sequence, each with seals */}
        {[319, 366].map((x, i) => (
          <g key={x}>
            <rect x={x} y="153" width="11" height={i ? 90 : 55} fill="none" stroke="currentColor" strokeWidth="1.75" />
            <Resilient x={x} y={149} w={11} h={3.5} />
            <Resilient x={x} y={i ? 244 : 209} w={11} h={3.5} />
          </g>
        ))}
        {/* duct: flexible between the shells, silencer inside */}
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 94 H38 M6 108 H38 M52 94 H78 M52 108 H78" />
          <rect x="78" y="88" width="54" height="26" />
        </g>
        <path d="M38 94 l3 -4 l4 8 l4 -8 l3 4 M38 108 l3 -4 l4 8 l4 -8 l3 4" fill="none" className="stroke-accent" strokeWidth="1.75" />
        <rect x="82" y="90" width="46" height="6" fill={f.wool} stroke="currentColor" strokeWidth="0.75" />
        <rect x="82" y="106" width="46" height="6" fill={f.wool} stroke="currentColor" strokeWidth="0.75" />
      </>
    ),
  },

  'room-reflections': {
    callouts: [
      { at: [186, 172], to: [186, 145] },
      { at: [264, 212], to: [236, 198] },
      { at: [112, 74], to: [150, 46] },
      { at: [326, 78], to: [354, 104] },
    ],
    body: (f) => (
      <>
        <Solid x={14} y={18} w={372} h={16} f={f} />
        <Solid x={14} y={236} w={372} h={18} f={f} />
        <Solid x={14} y={34} w={14} h={202} f={f} />
        <Solid x={372} y={34} w={14} h={202} f={f} />
        <Source x={52} y={145} />
        <Listener x={302} y={145} />
        {/* absorbent panel on the ceiling */}
        <rect x="144" y="35" width="92" height="14" fill={f.wool} className="stroke-accent" strokeWidth="2" />
        {/* diffuser: wells of different depth on the rear wall */}
        <path d="M371 92 H352 V104 H362 V116 H346 V128 H358 V140 H350 V152 H364 V164 H346 V176 H358 V188 H371 Z" fill="none" className="stroke-accent" strokeWidth="2" strokeLinejoin="round" />
        <g fill="none" stroke="currentColor">
          <path d="M80 145 H288" strokeWidth="2.5" markerEnd={f.arrow} />
          <path d="M80 152 L186 235 L290 160" strokeWidth="1.5" markerEnd={f.arrow} />
          <path d="M80 138 L190 51" strokeWidth="1.5" />
          <path d="M190 51 L290 130" strokeWidth="1.2" strokeDasharray="3 5" opacity="0.6" />
        </g>
        <g fill="none" className="stroke-accent" strokeWidth="1.5">
          <path d="M344 134 L326 116" markerEnd={f.arrowAccent} />
          <path d="M342 146 H322" markerEnd={f.arrowAccent} />
          <path d="M342 158 L326 176" markerEnd={f.arrowAccent} />
        </g>
      </>
    ),
  },
};
