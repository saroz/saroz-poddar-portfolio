// A line drawing of where I work, for the contact section, filled from its left edge to its right:
// pine trees, a stupa with its watching eyes and two strings of prayer flags, a small stone temple
// with a curved tower, a tiered pagoda temple on its stepped plinth, the Dharahara tower, and three
// Newari town houses, with the Himalaya, a sun and a few birds behind them. It is drawn in the
// current text colour with one stroke width (the stroke does not scale with the drawing), and nothing
// in it moves. It belongs on the red surface: everything that stands in front of the mountains is
// filled with that red (fill-red), so the mountains stop behind it. There is no ground line: the
// buildings stand on the bottom edge of whatever holds the drawing.

// The thirteen rings of the stupa's spire: a line across it every 5px, narrowing towards the top.
const rings = Array.from({ length: 11 }, (_, i) => {
  const y = 195 - i * 5;
  const half = 20 - (200 - y) * 0.25;
  return `M${190 - half} ${y}H${190 + half}`;
}).join('');

// The steps up the middle of the temple's plinth.
const stairs = Array.from({ length: 5 }, (_, i) => `M465 ${324 - i * 6}H495`).join('');

// A pine: a trunk at x, and tiers of branches as triangles, widest first. Each tier is its own filled
// shape, so the one above covers the tip of the one below.
function Pine({ x, tiers }: { x: number; tiers: [top: number, bottom: number, half: number][] }) {
  return (
    <>
      <path vectorEffect="non-scaling-stroke" d={`M${x} 330V${tiers[0][1]}`} />
      {tiers.map(([top, bottom, half]) => (
        <path key={top} vectorEffect="non-scaling-stroke" className="fill-red" d={`M${x - half} ${bottom}L${x} ${top}L${x + half} ${bottom}z`} />
      ))}
    </>
  );
}

// The two strings of prayer flags, from the top of the stupa down to the ground and across to the temple.
const strings = ['M190 112Q118 196 26 304', 'M190 112Q320 172 468 148'];

export function NepalSkyline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 900 331"
      preserveAspectRatio="xMinYMax meet"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <g vectorEffect="non-scaling-stroke">
        {/* the Himalaya, fainter, with a snow line on the three highest peaks */}
        <g opacity={0.45}>
          <path vectorEffect="non-scaling-stroke" d="M0 262 58 204 96 232 160 150 204 196 262 112 310 178 348 152 408 214 462 168 520 216 578 182 640 232 692 190 740 236 792 198 842 240 900 208" />
          <path vectorEffect="non-scaling-stroke" d="M142 173l12 9 9-10 12 8M243 136l12 10 9-12 13 10M335 161l9 6 7-7 8 6" />
          <circle vectorEffect="non-scaling-stroke" cx="575" cy="70" r="20" />
          {/* birds */}
          <path vectorEffect="non-scaling-stroke" d="M392 58q6-7 12 0q6-7 12 0M428 82q5-6 10 0q5-6 10 0M760 96q6-7 12 0q6-7 12 0M800 74q5-6 10 0q5-6 10 0" />
        </g>

        {/* the buildings as solid shapes in the surface's red, so the mountains stop behind them */}
        <path
          stroke="none"
          className="fill-red"
          d={
            'M80 330v-14h20v-12h20v-10h5a65 60 0 0 1 43-57V200h2l15-60h10l15 60h2v37a65 60 0 0 1 43 57h5v10h20v12h20v14z' +
            'M370 330v-12h20v-12h20v-12h20v-38h-30l42-28h6v-20h-22l31-24h5v-16h-15l23-22h20l23 22h-15v16h5l31 24h-22v20h6l42 28h-30v38h20v12h20v12h20v12z' +
            'M636 330v-10h8v-8h10l6-192h-8v-8h10V92h16v20h10v8h-8l6 192h10v8h8v10z' +
            'M316 330v-8h4v-8h4v-24q2-40 11-58q9 18 11 58v24h4v8h4v8z' +
            'M722 330V216h-14l18-18h48l18 18h-14v114zM786 330V180h-14l20-20h50l20 20h-14v150zM854 330V232h-10l16-16h28l12 16h-6v98z'
          }
        />

        {/* the prayer flags: each string, and under it a broken thick line that reads as the flags */}
        {strings.map((d) => (
          <path key={d} vectorEffect="non-scaling-stroke" d={d} opacity={0.7} />
        ))}
        {strings.map((d) => (
          <path key={d} d={d} transform="translate(0 5)" strokeWidth={7} strokeLinecap="butt" strokeDasharray="6 10" opacity={0.55} />
        ))}

        {/* the stupa: three terraces, the dome, the box with the eyes, the ringed spire, the pinnacle */}
        <path
          vectorEffect="non-scaling-stroke"
          d={
            'M80 330v-14h220v14M100 316v-12h180v12M120 304v-10h140v10' +
            'M125 294a65 60 0 0 1 130 0' +
            'M168 237V200h44v37M163 200h54' +
            'M170 200l15-60h10l15 60' +
            rings +
            'M181 140h18M185 140l5-14 5 14M190 126v-10'
          }
        />
        <circle vectorEffect="non-scaling-stroke" cx="190" cy="113" r="3" />
        <path vectorEffect="non-scaling-stroke" d="M174 217q6-7 12 0q-6 4-12 0M194 217q6-7 12 0q-6 4-12 0M173 210q7-4 14 0M193 210q7-4 14 0M190 221q-3 6 2 7" />

        {/* the temple: a stepped plinth with stairs, three storeys, a wide roof over each, the pinnacle */}
        <path
          vectorEffect="non-scaling-stroke"
          d={
            'M370 330v-12h220v12M390 318v-12h180v12M410 306v-12h140v12' +
            'M465 330V294M495 330V294' +
            stairs +
            'M430 294V256M530 294V256M446 294V256M514 294V256M470 294v-26h20v26' +
            'M388 252l8 4h168l8-4M400 256l42-28h76l42 28' +
            'M448 228V208M512 228V208M472 226v-12h16v12' +
            'M416 204l7 4h114l7-4M426 208l31-24h46l31 24' +
            'M462 184V168M498 184V168' +
            'M438 164l6 4h72l6-4M447 168l23-22h20l23 22' +
            'M480 146v-6M473 140q7-14 14 0zM480 130v-12'
          }
        />
        <circle vectorEffect="non-scaling-stroke" cx="480" cy="115" r="2.5" />

        {/* Dharahara: a stepped base, the tall tapering shaft with its bands, door and windows, the
            balcony, the drum above it, and the domed top with its spire */}
        <path
          vectorEffect="non-scaling-stroke"
          d={
            'M636 330v-10h68v10M644 320v-8h52v8' +
            'M654 312l6-192M686 312l-6-192' +
            'M655.3 270h29.4M656.9 220h26.2M658.4 170h23.2' +
            'M664 312v-14q6-9 12 0v14M668 252v-9q2-4 4 0v9M668 202v-9q2-4 4 0v9M668 152v-9q2-4 4 0v9' +
            'M650 120h40M652 120v-8h36v8M661 120v-8M670 120v-8M679 120v-8' +
            'M662 112V92M678 112V92M659 92h22M661 92q9-24 18 0M670 80v-22'
          }
        />
        <circle vectorEffect="non-scaling-stroke" cx="670" cy="55" r="2.5" />

        {/* a small stone temple between the stupa and the pagoda: steps, a doorway, a curved tower */}
        <path
          vectorEffect="non-scaling-stroke"
          d={
            'M316 330v-8h38v8M320 322v-8h30v8M324 314v-24M346 314v-24M321 290h28' +
            'M331 314v-12q4-6 8 0v12' +
            'M324 290q2-40 11-58q9 18 11 58M327 270h16M330 252h10M335 232v-9'
          }
        />
        <circle vectorEffect="non-scaling-stroke" cx="335" cy="221" r="2" />

        {/* three Newari town houses, tall and narrow. Each has a low tiled roof whose eaves reach well
            past the walls on slanted struts, a wide carved bay window on the top floor with its sill,
            small lattice windows below, a double line at each floor, and an open ground floor of wooden
            pillars under a beam. They are tall so they still show above the dock, which sits over this
            end of the drawing on wide screens. */}
        <path
          vectorEffect="non-scaling-stroke"
          d={
            // first house
            'M722 330V216M778 330V216M708 216h84M712 216l14-18h48l14 18M722 232l-10-14M778 232l10-14' +
            'M734 224h32v18h-32zM742 224v18M750 224v18M758 224v18M731 243h38' +
            'M722 252h56M722 255h56M730 264h12v16h-12zM758 264h12v16h-12zM736 264v16M730 272h12M764 264v16M758 272h12' +
            'M722 292h56M728 300h44M736 330v-30M750 330v-30M764 330v-30' +
            // second house, the tallest
            'M786 330V180M848 330V180M772 180h90M776 180l16-20h50l16 20M786 198l-10-16M848 198l10-16' +
            'M799 190h36v18h-36zM806 190v18M813 190v18M821 190v18M828 190v18M796 209h42' +
            'M786 216h62M786 219h62M793 228h11v16h-11zM811.5 228h11v16h-11zM830 228h11v16h-11zM793 236h11M811.5 236h11M830 236h11' +
            'M786 254h62M795 264h12v16h-12zM827 264h12v16h-12zM801 264v16M833 264v16M813 262h8v20h-8z' +
            'M786 292h62M792 300h50M800 330v-30M817 330v-30M834 330v-30' +
            // third house
            'M854 330V232M894 330V232M844 232h56M848 232l12-16h28l12 16M854 246l-8-12M894 246l6-12' +
            'M863 241h22v15h-22zM870 241v15M878 241v15M860 257h28' +
            'M854 266h40M867 276h14v14h-14zM874 276v14M854 298h40M868 330v-22h12v22'
          }
        />

        {/* pines at the left edge and beside the tower */}
        <Pine x={28} tiers={[[292, 316, 17], [278, 302, 13], [264, 288, 9]]} />
        <Pine x={60} tiers={[[300, 320, 13], [288, 308, 9]]} />
        <Pine x={612} tiers={[[258, 290, 15], [244, 272, 12], [230, 256, 9]]} />
      </g>
    </svg>
  );
}
