import type { ChipProps } from "@tscircuit/props"

/**
 * DFRobot DFR1015 DC-DC buck module (7.5-30V in, 5V out as shipped), 27.3 x 20 mm.
 * From DFRobot's dimension drawing, seen from the top: input pins on the
 * left edge, output pins on the right edge, 23.368 mm apart. Each side has a
 * "-" pair at the top and a "+" pair at the bottom (2.54 mm pitch, 10.922 mm
 * between the inner holes), 0.889 mm holes. Mount on 2.54 mm pin headers.
 */
const BODY_W = 27.305
const BODY_H = 20
const X = 23.368 / 2
const Y_INNER = 10.922 / 2
const Y_OUTER = Y_INNER + 2.54

const pinLabels = {
  pin1: ["VIN_NEG1"],
  pin2: ["VIN_NEG2"],
  pin3: ["VIN_POS1"],
  pin4: ["VIN_POS2"],
  pin5: ["VOUT_NEG1"],
  pin6: ["VOUT_NEG2"],
  pin7: ["VOUT_POS1"],
  pin8: ["VOUT_POS2"],
} as const

const pins = [
  { n: 1, x: -X, y: Y_OUTER },
  { n: 2, x: -X, y: Y_INNER },
  { n: 3, x: -X, y: -Y_INNER },
  { n: 4, x: -X, y: -Y_OUTER },
  { n: 5, x: X, y: Y_OUTER },
  { n: 6, x: X, y: Y_INNER },
  { n: 7, x: X, y: -Y_INNER },
  { n: 8, x: X, y: -Y_OUTER },
]

export const Dfr1015 = (props: ChipProps<typeof pinLabels>) => (
  <chip
    pinLabels={pinLabels}
    manufacturerPartNumber="DFR1015"
    pinAttributes={{
      VIN_POS1: { requiresPower: true },
      VIN_POS2: { requiresPower: true },
      VOUT_POS1: { providesPower: true },
      VOUT_POS2: { providesPower: true },
    }}
    schPinArrangement={{
      leftSide: { direction: "top-to-bottom", pins: ["VIN_POS1", "VIN_POS2", "VIN_NEG1", "VIN_NEG2"] },
      rightSide: { direction: "top-to-bottom", pins: ["VOUT_POS1", "VOUT_POS2", "VOUT_NEG1", "VOUT_NEG2"] },
    }}
    footprint={
      <footprint>
        {pins.map((p) => (
          <platedhole
            key={p.n}
            portHints={[`pin${p.n}`]}
            pcbX={p.x}
            pcbY={p.y}
            shape="circle"
            holeDiameter={1}
            outerDiameter={1.7}
          />
        ))}
        <silkscreenrect pcbX={0} pcbY={0} width={BODY_W} height={BODY_H} />
        <silkscreentext text="IN" pcbX={-X + 3} pcbY={0} fontSize={1.2} />
        <silkscreentext text="OUT 5V" pcbX={X - 4.5} pcbY={0} fontSize={1.2} />
        <silkscreentext text="-" pcbX={-X + 2} pcbY={Y_OUTER - 1.3} fontSize={1.5} />
        <silkscreentext text="+" pcbX={-X + 2} pcbY={-Y_OUTER + 1.3} fontSize={1.5} />
        <courtyardrect pcbX={0} pcbY={0} width={BODY_W + 0.5} height={BODY_H + 0.5} />
      </footprint>
    }
    {...props}
  />
)
