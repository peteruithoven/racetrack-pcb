import type { ChipProps } from "@tscircuit/props"

/**
 * 0.56" 4-digit 7-segment clock display, common cathode, 14 pins.
 * Body 50.4 x 19 mm, pins in two rows of 7 at 2.54 mm pitch, rows 15.24 mm
 * apart. Seen from the front: pins 1..7 along the bottom row left to right,
 * pins 8..14 along the top row right to left.
 *
 * Colon: pin 8 is assumed to be the colon anode and pin 7 the colon cathode.
 * Check this against the datasheet of the display you buy.
 */
export const BODY_W = 50.4
export const BODY_H = 19
const PITCH = 2.54
const ROW_Y = 7.62

const pinLabels = {
  pin1: ["SEG_E"],
  pin2: ["SEG_D"],
  pin3: ["SEG_DP"],
  pin4: ["SEG_C"],
  pin5: ["SEG_G"],
  pin6: ["DIG4"],
  pin7: ["COLON_K"],
  pin8: ["COLON_A"],
  pin9: ["SEG_B"],
  pin10: ["DIG3"],
  pin11: ["DIG2"],
  pin12: ["SEG_F"],
  pin13: ["SEG_A"],
  pin14: ["DIG1"],
} as const

const pins = Array.from({ length: 14 }, (_, i) => {
  const n = i + 1
  if (n <= 7) return { n, x: -3 * PITCH + (n - 1) * PITCH, y: -ROW_Y }
  return { n, x: 3 * PITCH - (n - 8) * PITCH, y: ROW_Y }
})

export const ClockDisplay4 = (props: ChipProps<typeof pinLabels>) => (
  <chip
    pinLabels={pinLabels}
    manufacturerPartNumber="0.56in 4-digit clock display CC"
    schPinArrangement={{
      leftSide: {
        direction: "top-to-bottom",
        pins: ["SEG_A", "SEG_B", "SEG_C", "SEG_D", "SEG_E", "SEG_F", "SEG_G", "SEG_DP", "COLON_A"],
      },
      rightSide: {
        direction: "top-to-bottom",
        pins: ["DIG1", "DIG2", "DIG3", "DIG4", "COLON_K"],
      },
    }}
    footprint={
      <footprint>
        {pins.map((p) =>
          p.n === 1 ? (
            <platedhole
              key={p.n}
              portHints={[`pin${p.n}`]}
              pcbX={p.x}
              pcbY={p.y}
              shape="circular_hole_with_rect_pad"
              holeDiameter={0.9}
              rectPadWidth={1.6}
              rectPadHeight={1.6}
            />
          ) : (
            <platedhole
              key={p.n}
              portHints={[`pin${p.n}`]}
              pcbX={p.x}
              pcbY={p.y}
              shape="circle"
              holeDiameter={0.9}
              outerDiameter={1.6}
            />
          ),
        )}
        <silkscreenrect pcbX={0} pcbY={0} width={BODY_W - 0.4} height={BODY_H} />
        <courtyardrect pcbX={0} pcbY={0} width={BODY_W - 0.3} height={BODY_H + 0.3} />
      </footprint>
    }
    {...props}
  />
)
