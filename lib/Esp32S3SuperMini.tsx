import type { ChipProps } from "@tscircuit/props"

/**
 * ESP32-S3 SuperMini (Tinytronics / nologo), plugged into two 1x9 female
 * headers. USB-C, native USB (no USB-serial chip), Wi-Fi + BLE.
 *
 * Footprint seen from the top, USB-C end towards +y. Two rows of 9 pins at
 * 2.54 mm, rows 15.24 mm apart (same as the C3 SuperMini dimension drawing);
 * board about 24 x 18 mm.
 *
 * Pin order from the vendor schematic (headers H1 / H2), top view, USB at top:
 *   left row  (pin1..pin9):   TX (GPIO43), RX (GPIO44), GPIO1 .. GPIO7
 *   right row (pin10..pin18): 5V, GND, 3V3, GPIO13 .. GPIO8
 *
 * The 5V pin is the USB VBUS line itself (no diode on the module), so feed it
 * through a diode (D3 on this board).
 */
const PITCH = 2.54
export const ROW_SPACING = 15.24
const MODULE_W = 18
const MODULE_L = 24

const pinLabels = {
  pin1: ["TX", "GPIO43"],
  pin2: ["RX", "GPIO44"],
  pin3: ["GPIO1"],
  pin4: ["GPIO2"],
  pin5: ["GPIO3"],
  pin6: ["GPIO4"],
  pin7: ["GPIO5"],
  pin8: ["GPIO6"],
  pin9: ["GPIO7"],
  pin10: ["V5"],
  pin11: ["GND"],
  pin12: ["V3_3"],
  pin13: ["GPIO13"],
  pin14: ["GPIO12"],
  pin15: ["GPIO11"],
  pin16: ["GPIO10"],
  pin17: ["GPIO9"],
  pin18: ["GPIO8"],
} as const

const pins = Array.from({ length: 18 }, (_, i) => {
  const n = i + 1
  const left = n <= 9
  const k = left ? n - 1 : n - 10
  return {
    n,
    x: (left ? -1 : 1) * (ROW_SPACING / 2),
    y: 4 * PITCH - k * PITCH,
  }
})

export const Esp32S3SuperMini = (props: ChipProps<typeof pinLabels>) => (
  <chip
    pinLabels={pinLabels}
    manufacturerPartNumber="ESP32-S3-SUPERMINI"
    pinAttributes={{
      V5: { requiresPower: true },
      V3_3: { providesPower: true },
      GND: { requiresGround: true },
    }}
    schPinArrangement={{
      leftSide: {
        direction: "top-to-bottom",
        pins: ["V5", "V3_3", "GND", "TX", "RX", "GPIO1", "GPIO2", "GPIO3"],
      },
      rightSide: {
        direction: "top-to-bottom",
        pins: [
          "GPIO11", "GPIO12", "GPIO10", "GPIO13", "GPIO8", "GPIO9",
          "GPIO7", "GPIO6", "GPIO5", "GPIO4",
        ],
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
              holeDiameter={1}
              rectPadWidth={1.7}
              rectPadHeight={1.7}
            />
          ) : (
            <platedhole
              key={p.n}
              portHints={[`pin${p.n}`]}
              pcbX={p.x}
              pcbY={p.y}
              shape="circle"
              holeDiameter={1}
              outerDiameter={1.7}
            />
          ),
        )}
        <silkscreenrect pcbX={0} pcbY={0} width={MODULE_W} height={MODULE_L} />
        <silkscreentext text="USB-C" pcbX={0} pcbY={MODULE_L / 2 - 1.5} fontSize={1} />
        {/*
          Courtyard only around the two female headers: the module sits
          8.5 mm up on them, so low SMD parts may go underneath it.
        */}
        {[-1, 1].map((side) => (
          <courtyardrect
            key={side}
            pcbX={(side * ROW_SPACING) / 2}
            pcbY={0}
            width={PITCH + 0.5}
            height={9 * PITCH + 0.5}
          />
        ))}
      </footprint>
    }
    {...props}
  />
)
