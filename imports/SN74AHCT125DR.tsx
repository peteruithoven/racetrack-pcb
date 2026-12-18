import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["N_1OE"],
  pin2: ["1A"],
  pin3: ["1Y"],
  pin4: ["N_2OE"],
  pin5: ["2A"],
  pin6: ["2Y"],
  pin7: ["GND"],
  pin8: ["3Y"],
  pin9: ["3A"],
  pin10: ["N_3OE"],
  pin11: ["4Y"],
  pin12: ["4A"],
  pin13: ["N_4OE"],
  pin14: ["VCC"]
} as const

const pinAttributes = {
  pin7: {requiresGround: true, mustBeConnected: true},
  pin14: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true, recommendedDecouplingCapacitorCapacitance: "100nF"},
  pin8: {isOutput: true, canUseTriState: true, canUsePushPull: true},
  pin9: {isInput: true, mustBeConnected: true},
  pin10: {isInput: true, mustBeConnected: true},
  pin11: {isOutput: true, canUseTriState: true, canUsePushPull: true},
  pin12: {isInput: true, mustBeConnected: true},
  pin13: {isInput: true, mustBeConnected: true},
  pin6: {isOutput: true, canUseTriState: true, canUsePushPull: true},
  pin5: {isInput: true, mustBeConnected: true},
  pin4: {isInput: true, mustBeConnected: true},
  pin3: {isOutput: true, canUseTriState: true, canUsePushPull: true},
  pin2: {isInput: true, mustBeConnected: true},
  pin1: {isInput: true, mustBeConnected: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const SN74AHCT125DR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C155176"
  ]
}}
      manufacturerPartNumber="SN74AHCT125DR"
      footprint="soic14_pillpads_w7.28mm_pw0.57mm_pl2.04mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C155176.obj?uuid=265efcdb862f47cf9eef6843d570fde7",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C155176.step?uuid=265efcdb862f47cf9eef6843d570fde7",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: -0.000025399999913133797, z: -0.099425 },
      }}
      {...props}
    />
  )
}