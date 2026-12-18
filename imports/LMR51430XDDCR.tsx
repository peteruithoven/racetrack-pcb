import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["GND"],
  pin2: ["SW"],
  pin3: ["VIN"],
  pin4: ["FB"],
  pin5: ["EN"],
  pin6: ["CB"]
} as const

const pinAttributes = {
  pin1: {requiresGround: true, requiresVoltage: 0, mustBeConnected: true},
  pin3: {requiresPower: true, mustBeConnected: true, shouldHaveDecouplingCapacitor: true},
  pin2: {isOutput: true},
  pin4: {isInput: true},
  pin5: {isInput: true, mustBeConnected: true},
  pin6: {mustBeConnected: true}
} satisfies NonNullable<ChipProps["pinAttributes"]>

export const LMR51430XDDCR = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      pinAttributes={pinAttributes}
      supplierPartNumbers={{
  "jlcpcb": [
    "C5185863"
  ]
}}
      manufacturerPartNumber="LMR51430XDDCR"
      footprint="dfn6_p0.95mm_w3.3702mm_pw0.532mm_pl1.072mm_pin1location(leftside,bottom)"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5185863.obj?uuid=229b69761e2c45dba6a83d8866dec72d",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C5185863.step?uuid=229b69761e2c45dba6a83d8866dec72d",
        pcbRotationOffset: 90,
        modelOriginPosition: { x: -0.000012700000070253736, y: 0.000012700000070253736, z: -0.048939 },
      }}
      {...props}
    />
  )
}