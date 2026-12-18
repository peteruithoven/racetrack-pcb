import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["VHV"],
  pin2: ["CFG2","SCL"],
  pin3: ["CFG3","SDA"],
  pin4: ["DP"],
  pin5: ["DM"],
  pin6: ["CC2"],
  pin7: ["CC1"],
  pin8: ["VBUS"],
  pin9: ["CFG1"],
  pin10: ["PG"],
  pin11: ["GND"]
} as const

const pinAttributes = {
  pin8: {isInput: true, mustBeConnected: true},
  pin11: {requiresGround: true},
  pin10: {isOutput: true, canUseTriState: true, needsExternalPullup: true, canUseOpenDrain: true},
  pin9: {isInput: true},
  pin7: {isInput: true, isOutput: true, isBidirectional: true},
  pin6: {isInput: true, isOutput: true, isBidirectional: true},
  pin5: {isInput: true, isOutput: true, isBidirectional: true},
  pin4: {isInput: true, isOutput: true, isBidirectional: true},
  pin3: {isInput: true, isOutput: true, isBidirectional: true, capabilities: ["i2c_sda"], canUseInternalPullup: true},
  pin2: {isInput: true, capabilities: ["i2c_scl"], canUseInternalPullup: true},
  pin1: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true, recommendedDecouplingCapacitorCapacitance: "1uF"}
} satisfies NonNullable<ChipProps["pinAttributes"]>

const footprinterPinLabels = {
  ...pinLabels,
  "pin11": [...pinLabels["pin11"], "thermalpad"],
} as const

export const CH224A = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={footprinterPinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C42459160"
  ]
}}
      manufacturerPartNumber="CH224A"
      footprint="dfn10_thermalpad2.1mmx3.3mm_p1mm_w7.5mm_pl1.5mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C42459160.obj?uuid=c37139ac11be40009679f32869d9459d",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C42459160.step?uuid=c37139ac11be40009679f32869d9459d",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0.000063500000123895, y: 0, z: -0.81 },
      }}
      {...props}
    />
  )
}