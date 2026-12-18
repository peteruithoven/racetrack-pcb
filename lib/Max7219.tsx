import type { ChipProps } from "@tscircuit/props"

/**
 * XL7219 (SOP-24 300 mil, LCSC C561315): pin-compatible clone of the Maxim
 * MAX7219CWG (C9964) at about a fifth of the price. Pinout from the MAX7219
 * datasheet (XLSEMI sells the XL7219 as a drop-in replacement).
 */
const pinLabels = {
  pin1: ["DIN"],
  pin2: ["DIG0"],
  pin3: ["DIG4"],
  pin4: ["GND1"],
  pin5: ["DIG6"],
  pin6: ["DIG2"],
  pin7: ["DIG3"],
  pin8: ["DIG7"],
  pin9: ["GND2"],
  pin10: ["DIG5"],
  pin11: ["DIG1"],
  pin12: ["LOAD"],
  pin13: ["CLK"],
  pin14: ["SEG_A"],
  pin15: ["SEG_F"],
  pin16: ["SEG_B"],
  pin17: ["SEG_G"],
  pin18: ["ISET"],
  pin19: ["VPLUS"],
  pin20: ["SEG_C"],
  pin21: ["SEG_E"],
  pin22: ["SEG_DP"],
  pin23: ["SEG_D"],
  pin24: ["DOUT"],
} as const

export const Max7219 = (props: ChipProps<typeof pinLabels>) => (
  <chip
    pinLabels={pinLabels}
    manufacturerPartNumber="XL7219"
    supplierPartNumbers={{ jlcpcb: ["C561315"] }}
    footprint="soic24_pillpads_w11.88mm_pw0.57mm_pl2.39mm"
    pinAttributes={{
      VPLUS: { requiresPower: true },
      GND1: { requiresGround: true },
      GND2: { requiresGround: true },
    }}
    noConnect={["DIG5", "DIG6", "DIG7"]}
    schPinArrangement={{
      leftSide: {
        direction: "top-to-bottom",
        pins: ["VPLUS", "ISET", "DIN", "CLK", "LOAD", "DOUT", "GND1", "GND2"],
      },
      rightSide: {
        direction: "top-to-bottom",
        pins: [
          "SEG_A", "SEG_B", "SEG_C", "SEG_D", "SEG_E", "SEG_F", "SEG_G", "SEG_DP",
          "DIG0", "DIG1", "DIG2", "DIG3", "DIG4", "DIG5", "DIG6", "DIG7",
        ],
      },
    }}
    {...props}
  />
)
