import type { ChipProps } from "@tscircuit/props"

const pinLabels = {
  pin1: ["pin1"],
  pin2: ["pin2"]
} as const

export const S2B_XH_A_LF__SN_ = (props: ChipProps<typeof pinLabels>) => {
  return (
    <chip
      pinLabels={pinLabels}
      supplierPartNumbers={{
  "jlcpcb": [
    "C157931"
  ]
}}
      manufacturerPartNumber="S2B-XH-A(LF)(SN)"
      footprint={<footprint insertionDirection="from_top">
        <platedhole  portHints={["pin1"]} pcbX="1.27mm" pcbY="0mm" outerDiameter="1.6999966mm" holeDiameter="1.1000232mm" shape="circle" />
<platedhole  portHints={["pin2"]} pcbX="-1.27mm" pcbY="0mm" outerDiameter="1.6999966mm" holeDiameter="1.1000232mm" shape="circle" />
<silkscreenpath route={[{"x":-3.699992600000087,"y":-2.3000207999999702},{"x":-3.699992600000087,"y":9.200007000000028}]} />
<silkscreenpath route={[{"x":-3.699992600000087,"y":9.200007000000028},{"x":3.699992599999973,"y":9.200007000000028}]} />
<silkscreenpath route={[{"x":3.699992599999973,"y":9.200007000000028},{"x":3.699992599999973,"y":-2.2999953999999434}]} />
<silkscreenpath route={[{"x":-3.699992600000087,"y":-2.2999953999999434},{"x":-2.5499821999999313,"y":-2.2999953999999434},{"x":-2.5499821999999313,"y":0}]} />
<silkscreenpath route={[{"x":3.7000179999998863,"y":-2.2999953999999434},{"x":2.549956800000018,"y":-2.2999953999999434},{"x":2.549956800000018,"y":0}]} />
<silkscreenpath route={[{"x":-2.5499821999999313,"y":9.199981600000001},{"x":-2.5499821999999313,"y":6.649974000000043},{"x":-1.54998420000004,"y":6.649974000000043},{"x":-1.54998420000004,"y":9.199981600000001}]} />
<silkscreenpath route={[{"x":1.5500857999999198,"y":9.174886399999991},{"x":1.5500857999999198,"y":6.624878800000033},{"x":2.550083799999811,"y":6.624878800000033},{"x":2.550083799999811,"y":9.174886399999991}]} />
<silkscreenpath route={[{"x":-3.7007800000001225,"y":0},{"x":-2.3511256000001595,"y":0}]} />
<silkscreenpath route={[{"x":-0.1888490000001184,"y":0},{"x":0.18887439999991784,"y":0}]} />
<silkscreenpath route={[{"x":2.351150999999959,"y":0},{"x":3.699992599999973,"y":0}]} />
<silkscreentext text="{NAME}" pcbX="0.0127mm" pcbY="10.2202mm" anchorAlignment="center" fontSize="1mm" />
<fabricationnotepath route={[{"x":1.5999967999998717,"y":9.149968999999942},{"x":1.5999967999998717,"y":6.649974000000043},{"x":2.4999950000000126,"y":6.649974000000043},{"x":2.4999950000000126,"y":9.149968999999942},{"x":1.5999967999998717,"y":9.149968999999942}]} strokeWidth="0mm" isFilled hasStroke={false} />
<fabricationnotepath route={[{"x":-2.4999950000001263,"y":9.199981600000115},{"x":-2.4999950000001263,"y":6.700012000000129},{"x":-1.5999714000000722,"y":6.700012000000129},{"x":-1.5999714000000722,"y":9.199981600000115},{"x":-2.4999950000001263,"y":9.199981600000115}]} strokeWidth="0mm" isFilled hasStroke={false} />
<courtyardoutline outline={[{"x":-3.949992600000087,"y":9.46499300000005},{"x":3.949992599999973,"y":9.46499300000005},{"x":3.949992599999973,"y":-2.534983999999895},{"x":-3.949992600000087,"y":-2.534983999999895},{"x":-3.949992600000087,"y":9.46499300000005}]} />
      </footprint>}
      cadModel={{
        objUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C157931.obj?uuid=62676bb5af5f42e6aed373b0523397e0",
        stepUrl: "https://modelcdn.tscircuit.com/easyeda_models/assets/C157931.step?uuid=62676bb5af5f42e6aed373b0523397e0",
        pcbRotationOffset: 180,
        modelOriginPosition: { x: 0.0004999999999999449, y: 3.4650045000000773, z: -0.000006799999999973494 },
      }}
      {...props}
    />
  )
}