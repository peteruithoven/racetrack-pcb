import type { InductorProps } from "@tscircuit/props"

export const SMMS0630_6R8M = (props: Omit<InductorProps, "inductance">) => {
  return (
    <inductor
      inductance="6.8uH"
      supplierPartNumbers={{
  "jlcpcb": [
    "C128690"
  ]
}}
      manufacturerPartNumber="SMMS0630-6R8M"
      footprint="smdpads2_p6.0698mm_pw2.35mm_ph3.5mm_cyw8.9198mm_cyh7.1mm"
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C128690.obj?uuid=484d62df9f9b401e85d563d919dc12a2",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C128690.step?uuid=484d62df9f9b401e85d563d919dc12a2",
        pcbRotationOffset: 0,
        modelOriginPosition: { x: 0, y: 0.000500000000000167, z: 0 },
      }}
      {...props}
    />
  )
}