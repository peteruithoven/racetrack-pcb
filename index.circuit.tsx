import { AO3400A } from "./imports/AO3400A"
import { B5819W_SL } from "./imports/B5819W_SL"
import { CH224A } from "./imports/CH224A"
import { LMR51430XDDCR } from "./imports/LMR51430XDDCR"
import { S2B_XH_A_LF__SN_ as XH2Side } from "./imports/S2B_XH_A_LF__SN_"
import { S3B_XH_A_LF__SN_ as XH3Side } from "./imports/S3B_XH_A_LF__SN_"
import { SMMS0630_6R8M } from "./imports/SMMS0630_6R8M"
import { SN74AHCT125DR } from "./imports/SN74AHCT125DR"
import { SS34 } from "./imports/SS34"
import { TYPE_C_6P } from "./imports/TYPE_C_6P"
import { ClockDisplay4 } from "./lib/ClockDisplay4"
import { Esp32S3SuperMini } from "./lib/Esp32S3SuperMini"
import { Max7219 } from "./lib/Max7219"

/**
 * 4-lane toy car race timer.
 *
 * ESP32-S3 SuperMini. A dome button (GPIO8) drops the starting gate (2
 * solenoids via one AO3400A on GPIO13, gate driven at 5V by the spare
 * 74AHCT125 buffer) and starts 4 timers. A TCRT5000 at the end of each lane
 * (GPIO7/6/5/4) stops that lane's time, shown on one 4-digit display per
 * lane, each driven by an XL7219 (MAX7219 clone, daisy-chained SPI: MOSI
 * GPIO11, CLK GPIO12, LOAD GPIO10, buffered to 5V logic by a 74AHCT125).
 *
 * Power: USB-C PD charger -> CH224A requests 12V -> solenoids, and an
 * LMR51430 buck makes 5V for the displays and the ESP32. CH224A PG (low =
 * 12V negotiated) goes to GPIO9.
 *
 * SMD parts on top for JLCPCB assembly. Through-hole: displays, ESP32 female
 * headers and the JST XH side-entry connectors.
 *
 * Every cable enters from the bottom edge (for mounting in a box), left to
 * right: lane sensors 1-4, solenoid 1 and 2, start button, USB-C 12V PD in.
 * Only the ESP32's own USB (programming) is on the left edge. The displays
 * face up.
 */

// Set to false to inspect placement without routing.
const ROUTE = true

const BOARD_W = 216
const BOARD_H = 52
const TOP = BOARD_H / 2
const BOTTOM = -BOARD_H / 2
const LEFT = -BOARD_W / 2
const RIGHT = BOARD_W / 2

const DISPLAY_PITCH = 50.4
const DISPLAY_Y = TOP - 1 - 19 / 2
// MAX7219 band right under the displays (pads ±5.9 mm when rotated 90°)
const MAX_Y = TOP - 27
const LANE_X = [0, 1, 2, 3].map((i) => (i - 1.5) * DISPLAY_PITCH)
// U2-U4 sit centred under their displays; U1 sits right of the ESP32's
// header rows.
const MAX_X = [-68, LANE_X[1]!, LANE_X[2]!, LANE_X[3]!]

// ESP32-S3 SuperMini (24 x 18 mm) in the bottom-left corner, USB-C towards
// the left edge, 7 mm in so the corner mounting hole stays. It rides 8.5 mm up
// on female headers: U5, C10, R44 and D3 sit underneath it.
const ESP_X = LEFT + 7 + 12
const ESP_Y = BOTTOM + 10.5

// JST XH side entry: pins at y=0, mating face at y=+9.2 in the footprint frame.
const XH_DEPTH = 9.2
const XH_BOTTOM_Y = BOTTOM + XH_DEPTH + 0.3 // rotated 180: opening faces -y

// Bottom-edge ports, left to right
// Sensor sockets on a 16 mm pitch: each lane's two resistors stand in the gap
// left of its socket, so nothing sits above the sockets.
const SENSOR_X = [-56, -40, -24, -8]
const SOL_X = [12, 26]
const BTN_X = 40
// Solenoid MOSFET cluster between lane 4 and SOL 1, where no driver sits above
const GATE_X = 3
const GATE_Y = BOTTOM + 16
// USB-C mouth (footprint y=-4.9, model to -5.15) 0.3 mm inside the bottom edge
const USB_X = 94
// Buck converter (U8); its parts are placed relative to it
const BUCK_X = 79
const BUCK_Y = BOTTOM + 12
const USB_Y = BOTTOM + 5.45

// Connector labels go just inboard of the XH pins, outside the housing.
const LABEL_BOTTOM_Y = XH_BOTTOM_Y + 3.0

const R0603 = "0603"

// Schematic: Displays sheet, 2 x 2 grid of (MAX7219, display)
const DSCH = [
  { x: -9, y: 5 },
  { x: 7, y: 5 },
  { x: -9, y: -6 },
  { x: 7, y: -6 },
]

const DisplayLane = ({ i }: { i: number }) => {
  const n = i + 1
  const x = LANE_X[i]!
  const mx = MAX_X[i]!
  const s = DSCH[i]!
  const seg = (name: string) => `net.L${n}_${name}`
  const sch = { schSheetName: "Displays", schSectionName: `Lane${n}` }
  return (
    <>
      <Max7219
        name={`U${n}`}
        pcbX={mx}
        pcbY={MAX_Y}
        pcbRotation={90}
        schX={s.x}
        schY={s.y}
        {...sch}
        connections={{
          VPLUS: "net.V5",
          GND1: "net.GND",
          GND2: "net.GND",
          ISET: `net.L${n}_ISET`,
          DIN: i === 0 ? "net.DIN_5V" : `net.DAISY_${i}`,
          ...(i === 3 ? {} : { DOUT: `net.DAISY_${n}` }),
          CLK: "net.CLK_5V",
          LOAD: "net.LOAD_5V",
          SEG_A: seg("A"),
          SEG_B: seg("B"),
          SEG_C: seg("C"),
          SEG_D: seg("D"),
          SEG_E: seg("E"),
          SEG_F: seg("F"),
          SEG_G: seg("G"),
          SEG_DP: seg("DP"),
          DIG0: seg("DIG1"),
          DIG1: seg("DIG2"),
          DIG2: seg("DIG3"),
          DIG3: seg("DIG4"),
          DIG4: seg("COLON"),
        }}
        noConnect={i === 3 ? ["DIG5", "DIG6", "DIG7", "DOUT"] : ["DIG5", "DIG6", "DIG7"]}
      />
      <ClockDisplay4
        name={`DS${n}`}
        pcbX={x}
        pcbY={DISPLAY_Y}
        schX={s.x + 7}
        schY={s.y}
        {...sch}
        connections={{
          SEG_A: seg("A"),
          SEG_B: seg("B"),
          SEG_C: seg("C"),
          SEG_D: seg("D"),
          SEG_E: seg("E"),
          SEG_F: seg("F"),
          SEG_G: seg("G"),
          SEG_DP: seg("DP"),
          COLON_A: seg("DP"),
          DIG1: seg("DIG1"),
          DIG2: seg("DIG2"),
          DIG3: seg("DIG3"),
          DIG4: seg("DIG4"),
          COLON_K: seg("COLON"),
        }}
      />
      <resistor
        name={`R${n}`}
        resistance="10k"
        footprint={R0603}
        pcbX={mx + 10}
        pcbY={MAX_Y}
        pcbRotation={90}
        schX={s.x - 3}
        schY={s.y + 2}
        schRotation={270}
        {...sch}
        connections={{ pin1: "net.V5", pin2: `net.L${n}_ISET` }}
      />
      <capacitor
        name={`C${n}`}
        capacitance="100nF"
        footprint={R0603}
        pcbX={mx - 10}
        pcbY={MAX_Y + 3}
        pcbRotation={90}
        schX={-4.6 + i * 1.3}
        schY={0.2}
        schRotation={270}
        schSheetName="Displays"
        schSectionName="Decoupling"
        connections={{ pin1: "net.V5", pin2: "net.GND" }}
      />
      <capacitor
        name={`C${n + 4}`}
        capacitance="10uF"
        maxVoltageRating="16V"
        footprint="0805"
        pcbX={mx - 10}
        pcbY={MAX_Y - 2.5}
        pcbRotation={90}
        schX={0.6 + i * 1.3}
        schY={0.2}
        schRotation={270}
        schSheetName="Displays"
        schSectionName="Decoupling"
        connections={{ pin1: "net.V5", pin2: "net.GND" }}
      />
    </>
  )
}

const SensorLane = ({ i }: { i: number }) => {
  const n = i + 1
  const x = SENSOR_X[i]!
  const sch = { schSheetName: "Main", schSectionName: "Sensors" }
  const sx = 6.3 + i * 2.84
  return (
    <>
      <XH3Side
        name={`J${n + 10}`}
        pinLabels={{ pin1: "LED", pin2: "OUT", pin3: "GND" }}
        pcbX={x}
        pcbY={XH_BOTTOM_Y}
        pcbRotation={180}
        schX={sx}
        schY={-9.5}
        {...sch}
        connections={{ LED: `net.S${n}_LED`, OUT: `net.S${n}_OUT`, GND: "net.GND" }}
      />
      <resistor
        name={`R${n + 10}`}
        resistance="220"
        footprint="0805"
        pcbX={x - 8}
        pcbY={BOTTOM + 7}
        pcbRotation={90}
        schX={sx - 0.6}
        schY={-6.5}
        schRotation={270}
        {...sch}
        connections={{ pin1: "net.V5", pin2: `net.S${n}_LED` }}
      />
      <resistor
        name={`R${n + 20}`}
        resistance="10k"
        footprint={R0603}
        pcbX={x - 8}
        pcbY={BOTTOM + 3.5}
        pcbRotation={90}
        schX={sx + 0.6}
        schY={-6.5}
        schRotation={270}
        {...sch}
        connections={{ pin1: "net.V3_3", pin2: `net.S${n}_OUT` }}
      />
      {/* Labels sit inboard of the pins so they stay visible with the connector soldered on */}
      <silkscreentext text={`LANE ${n}`} pcbX={x} pcbY={LABEL_BOTTOM_Y + 1.5} fontSize={1} />
      {["LED", "OUT", "GND"].map((t, k) => (
        <silkscreentext key={t} text={t} pcbX={x - 2.5 + k * 2.5} pcbY={LABEL_BOTTOM_Y} fontSize={0.6} />
      ))}
    </>
  )
}

export default () => (
  <board
    width={`${BOARD_W}mm`}
    height={`${BOARD_H}mm`}
    layers={2}
    defaultTraceWidth="0.25mm"
    minTraceWidth="0.2mm"
    // JLCPCB standard via (0.3 mm drill, no surcharge) and clearances with margin
    pcbStyle={{ viaHoleDiameter: 0.3, viaPadDiameter: 0.6 }}
    minTraceToPadEdgeClearance="0.15mm"
    minPadEdgeToPadEdgeClearance="0.15mm"
    minViaHoleEdgeToViaHoleEdgeClearance="0.25mm"
    routeRemaining={ROUTE}
  >
    <net name="GND" isGroundNet nominalTraceWidth={0.4} routingPhaseIndex={0} />
    <net name="VBUS" isPowerNet nominalTraceWidth={0.6} routingPhaseIndex={0} />
    <net name="SOL_N" nominalTraceWidth={0.6} routingPhaseIndex={0} />
    <net name="SW" nominalTraceWidth={0.6} routingPhaseIndex={0} />
    <net name="V5" isPowerNet nominalTraceWidth={0.5} routingPhaseIndex={1} />
    <net name="V3_3" isPowerNet nominalTraceWidth={0.3} routingPhaseIndex={1} />
    <copperpour connectsTo="net.GND" layer="bottom" clearance="0.3mm" />

    <schematicsheet name="Power" displayName="Race timer: USB-C PD 12V, 5V buck, starting gate" sheetIndex={0} />
    <schematicsheet name="Main" displayName="Race timer: MCU and I/O" sheetIndex={1} />
    <schematicsheet name="Displays" displayName="Race timer: lane displays" sheetIndex={2} />

    <schematicsection name="Pd" displayName="USB-C PD sink, requests 12V" />
    <schematicsection name="Buck" displayName="12V -> 5V buck (LMR51430, 3A)" />
    <schematicsection name="Gate" displayName="Starting gate solenoids" />
    <schematicsection name="MCU" displayName="ESP32-S3 SuperMini" />
    <schematicsection name="Shift" displayName="SPI 3.3V -> 5V buffer" />
    <schematicsection name="Button" displayName="Start button" />
    <schematicsection name="Sensors" displayName="Lane finish sensors (TCRT5000)" />
    <schematicsection name="Decoupling" displayName="MAX7219 decoupling (one 100nF + 10uF per chip)" />
    <schematicsection name="Lane1" displayName="Lane 1" />
    <schematicsection name="Lane2" displayName="Lane 2" />
    <schematicsection name="Lane3" displayName="Lane 3" />
    <schematicsection name="Lane4" displayName="Lane 4" />

    {/* ======================================================= USB-C PD 12V */}
    <TYPE_C_6P
      name="J1"
      pcbX={USB_X}
      pcbY={USB_Y}
      schX={-10}
      schY={4}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{
        VBUS1: "net.VBUS",
        VBUS2: "net.VBUS",
        GND1: "net.GND",
        GND2: "net.GND",
        CC1: "net.CC1",
        CC2: "net.CC2",
        EH: "net.GND",
      }}
    />
    <CH224A
      name="U7"
      pcbX={USB_X}
      pcbY={BOTTOM + 14}
      pcbRotation={180}
      schX={-5}
      schY={4}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{
        VHV: "net.VBUS",
        VBUS: "net.VBUS",
        GND: "net.GND",
        CC1: "net.CC1",
        CC2: "net.CC2",
        CFG1: "net.PD_CFG1",
        PG: "net.PD_GOOD_N",
      }}
      noConnect={["CFG2", "CFG3", "DP", "DM"]}
    />
    <capacitor
      name="C20"
      capacitance="1uF"
      maxVoltageRating="50V"
      footprint={R0603}
      pcbX={USB_X - 4.5}
      pcbY={BOTTOM + 17}
      pcbRotation={270}
      schX={-6.5}
      schY={0.6}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{ pin1: "net.VBUS", pin2: "net.GND" }}
    />
    <resistor
      name="R40"
      resistance="24k"
      footprint={R0603}
      pcbX={USB_X - 4.5}
      pcbY={BOTTOM + 11.5}
      pcbRotation={90}
      schX={-2}
      schY={2.5}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{ pin1: "net.PD_CFG1", pin2: "net.GND" }}
    />
    <resistor
      name="R41"
      resistance="10k"
      footprint={R0603}
      pcbX={USB_X + 2}
      pcbY={BOTTOM + 19}
      schX={-1}
      schY={5.5}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{ pin1: "net.V3_3", pin2: "net.PD_GOOD_N" }}
    />
    <capacitor
      name="C21"
      capacitance="22uF"
      maxVoltageRating="25V"
      footprint="0805"
      pcbX={USB_X + 5}
      pcbY={BOTTOM + 14}
      pcbRotation={90}
      schX={-5.2}
      schY={0.6}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Pd"
      connections={{ pin1: "net.VBUS", pin2: "net.GND" }}
    />

    {/* ============================================== 12V -> 5V buck, 3A */}
    {/* Values from the LMR51430 datasheet, Table 9-1 (500 kHz, 5V out). Feedback
        22k / 3k (both JLCPCB basic parts) gives 0.6 V x (1 + 22/3) = 5.0 V. */}
    <LMR51430XDDCR
      name="U8"
      pcbX={BUCK_X}
      pcbY={BUCK_Y}
      schX={4}
      schY={4}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{
        VIN: "net.VBUS",
        EN: "net.VBUS",
        GND: "net.GND",
        SW: "net.SW",
        CB: "net.BUCK_CB",
        FB: "net.BUCK_FB",
      }}
    />
    <capacitor
      name="C22"
      capacitance="4.7uF"
      maxVoltageRating="50V"
      footprint="0805"
      pcbX={BUCK_X + 4.5}
      pcbY={BUCK_Y + 2}
      pcbRotation={90}
      schX={-3.9}
      schY={0.6}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.VBUS", pin2: "net.GND" }}
    />
    <capacitor
      name="C23"
      capacitance="4.7uF"
      maxVoltageRating="50V"
      footprint="0805"
      pcbX={BUCK_X + 7}
      pcbY={BUCK_Y + 2}
      pcbRotation={90}
      schX={-2.6}
      schY={0.6}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.VBUS", pin2: "net.GND" }}
    />
    <capacitor
      name="C24"
      capacitance="100nF"
      maxVoltageRating="50V"
      footprint={R0603}
      pcbX={BUCK_X + 2.5}
      pcbY={BUCK_Y + 4.7}
      schX={-1.3}
      schY={0.6}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.VBUS", pin2: "net.GND" }}
    />
    <capacitor
      name="C25"
      capacitance="100nF"
      maxVoltageRating="16V"
      footprint={R0603}
      pcbX={BUCK_X - 3.5}
      pcbY={BUCK_Y + 3}
      schX={6.5}
      schY={6}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.BUCK_CB", pin2: "net.SW" }}
    />
    <SMMS0630_6R8M
      name="L1"
      pcbX={BUCK_X - 8}
      pcbY={BUCK_Y - 7}
      pcbRotation={90}
      schX={8}
      schY={4.5}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.SW", pin2: "net.V5" }}
    />
    <capacitor
      name="C26"
      capacitance="22uF"
      maxVoltageRating="25V"
      footprint="0805"
      pcbX={BUCK_X - 13.2}
      pcbY={BUCK_Y - 4}
      pcbRotation={90}
      schX={11}
      schY={3}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.V5", pin2: "net.GND" }}
    />
    <capacitor
      name="C27"
      capacitance="22uF"
      maxVoltageRating="25V"
      footprint="0805"
      pcbX={BUCK_X - 15.7}
      pcbY={BUCK_Y - 4}
      pcbRotation={90}
      schX={12}
      schY={3}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.V5", pin2: "net.GND" }}
    />
    <resistor
      name="R42"
      resistance="22k"
      footprint={R0603}
      pcbX={BUCK_X - 3}
      pcbY={BUCK_Y - 3.2}
      pcbRotation={90}
      schX={9.5}
      schY={1.5}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.V5", pin2: "net.BUCK_FB" }}
    />
    <resistor
      name="R43"
      resistance="3k"
      footprint={R0603}
      pcbX={BUCK_X - 0.2}
      pcbY={BUCK_Y - 5}
      schX={9.5}
      schY={-0.5}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Buck"
      connections={{ pin1: "net.BUCK_FB", pin2: "net.GND" }}
    />

    {/* ===================================================== Starting gate */}
    <AO3400A
      name="Q1"
      pcbX={GATE_X}
      pcbY={GATE_Y}
      pcbRotation={180}
      schX={-5}
      schY={-5}
      schSheetName="Power"
      schSectionName="Gate"
      connections={{ G: "net.GATE", D: "net.SOL_N", S: "net.GND" }}
    />
    <resistor
      name="R9"
      resistance="100"
      footprint={R0603}
      pcbX={GATE_X - 4}
      pcbY={GATE_Y + 3}
      schX={-8}
      schY={-4.6}
      schSheetName="Power"
      schSectionName="Gate"
      connections={{ pin1: "net.GATE_DRV", pin2: "net.GATE" }}
    />
    <resistor
      name="R10"
      resistance="10k"
      footprint={R0603}
      pcbX={GATE_X}
      pcbY={GATE_Y + 4}
      schX={-7}
      schY={-6.5}
      schRotation={270}
      schSheetName="Power"
      schSectionName="Gate"
      connections={{ pin1: "net.GATE", pin2: "net.GND" }}
    />
    {[0, 1].map((k) => (
      <SS34
        key={`d${k}`}
        name={`D${k + 1}`}
        pcbX={SOL_X[k]}
        pcbY={BOTTOM + 16}
        schX={-1 + k * 3}
        schY={-2.5}
        schRotation={90}
        schSheetName="Power"
        schSectionName="Gate"
        connections={{ anode: "net.SOL_N", cathode: "net.VBUS" }}
      />
    ))}
    {[0, 1].map((k) => (
      <XH2Side
        key={`js${k}`}
        name={`J${k + 2}`}
        pinLabels={{ pin1: "SOL_P", pin2: "SOL_N" }}
        schPinArrangement={{
          topSide: { direction: "left-to-right", pins: ["SOL_P"] },
          bottomSide: { direction: "left-to-right", pins: ["SOL_N"] },
        }}
        pcbX={SOL_X[k]}
        pcbY={XH_BOTTOM_Y}
        pcbRotation={180}
        schX={0 + k * 3}
        schY={-6}
        schSheetName="Power"
        schSectionName="Gate"
        connections={{ SOL_P: "net.VBUS", SOL_N: "net.SOL_N" }}
      />
    ))}

    {/* =============================================================== MCU */}
    <Esp32S3SuperMini
      name="U6"
      pcbX={ESP_X}
      pcbY={ESP_Y}
      pcbRotation={90}
      schX={2}
      schY={0}
      schSheetName="Main"
      schSectionName="MCU"
      connections={{
        V5: "net.ESP_VIN",
        V3_3: "net.V3_3",
        GND: "net.GND",
        // FSPI default pins: MOSI 11, CLK 12, CS 10
        GPIO11: "net.MOSI",
        GPIO12: "net.SCK",
        GPIO10: "net.LOAD",
        GPIO13: "net.SOL_EN",
        GPIO8: "net.BTN",
        GPIO9: "net.PD_GOOD_N",
        // ADC1 pins, so the firmware can also read the sensors as analogue
        GPIO7: "net.S1_OUT",
        GPIO6: "net.S2_OUT",
        GPIO5: "net.S3_OUT",
        GPIO4: "net.S4_OUT",
      }}
      noConnect={["TX", "RX", "GPIO1", "GPIO2", "GPIO3"]}
    />
    {/* Keeps the ESP32's own USB 5V from back-feeding the 5V rail and VBUS */}
    <B5819W_SL
      name="D3"
      pcbX={ESP_X + 7.5}
      pcbY={ESP_Y}
      pcbRotation={90}
      schX={-6}
      schY={4}
      schSheetName="Main"
      schSectionName="MCU"
      connections={{ anode: "net.V5", cathode: "net.ESP_VIN" }}
    />

    {/* ========================================== 3.3V -> 5V SPI buffer */}
    <SN74AHCT125DR
      name="U5"
      pcbX={ESP_X}
      pcbY={ESP_Y}
      schX={11}
      schY={7}
      schSheetName="Main"
      schSectionName="Shift"
      connections={{
        VCC: "net.V5",
        GND: "net.GND",
        "1A": "net.MOSI",
        "1Y": "net.DIN_5V",
        "2A": "net.SCK",
        "2Y": "net.CLK_5V",
        "3A": "net.LOAD",
        "3Y": "net.LOAD_5V",
        N_1OE: "net.GND",
        N_2OE: "net.GND",
        N_3OE: "net.GND",
        // 4th buffer: solenoid gate drive at 5V
        "4A": "net.SOL_EN",
        "4Y": "net.GATE_DRV",
        N_4OE: "net.GND",
      }}
    />
    {/* Keeps the solenoids off while the ESP32 boots (GPIO13 floats) */}
    <resistor
      name="R44"
      resistance="10k"
      footprint={R0603}
      pcbX={ESP_X - 7}
      pcbY={ESP_Y - 3}
      pcbRotation={90}
      schX={14.5}
      schY={4}
      schRotation={270}
      schSheetName="Main"
      schSectionName="Shift"
      connections={{ pin1: "net.SOL_EN", pin2: "net.GND" }}
    />
    <capacitor
      name="C10"
      capacitance="100nF"
      footprint={R0603}
      pcbX={ESP_X - 7}
      pcbY={ESP_Y + 3}
      pcbRotation={90}
      schX={8}
      schY={8}
      schRotation={270}
      schSheetName="Main"
      schSectionName="Shift"
      connections={{ pin1: "net.V5", pin2: "net.GND" }}
    />

    {/* ====================================================== Start button */}
    <XH2Side
      name="J4"
      pinLabels={{ pin1: "BTN", pin2: "GND" }}
      schPinArrangement={{
        topSide: { direction: "left-to-right", pins: ["BTN"] },
        bottomSide: { direction: "left-to-right", pins: ["GND"] },
      }}
      pcbX={BTN_X}
      pcbY={XH_BOTTOM_Y}
      pcbRotation={180}
      schX={-6}
      schY={-10}
      schSheetName="Main"
      schSectionName="Button"
      connections={{ BTN: "net.BTN", GND: "net.GND" }}
    />
    <resistor
      name="R30"
      resistance="10k"
      footprint={R0603}
      pcbX={BTN_X + 6.5}
      pcbY={BOTTOM + 7}
      pcbRotation={90}
      schX={-9}
      schY={-9}
      schRotation={270}
      schSheetName="Main"
      schSectionName="Button"
      connections={{ pin1: "net.V3_3", pin2: "net.BTN" }}
    />
    <capacitor
      name="C11"
      capacitance="100nF"
      footprint={R0603}
      pcbX={BTN_X + 9}
      pcbY={BOTTOM + 7}
      pcbRotation={270}
      schX={-10.5}
      schY={-10}
      schRotation={270}
      schSheetName="Main"
      schSectionName="Button"
      connections={{ pin1: "net.BTN", pin2: "net.GND" }}
    />

    {[0, 1, 2, 3].map((i) => (
      <SensorLane key={`s${i}`} i={i} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <DisplayLane key={`d${i}`} i={i} />
    ))}

    {/* ==================================================== Mounting holes */}
    <hole name="H1" diameter="3.2mm" pcbX={LEFT + 4} pcbY={TOP - 3.5} />
    <hole name="H2" diameter="3.2mm" pcbX={RIGHT - 4} pcbY={TOP - 3.5} />
    <hole name="H3" diameter="3.2mm" pcbX={LEFT + 4} pcbY={BOTTOM + 3.5} />
    <hole name="H4" diameter="3.2mm" pcbX={RIGHT - 4} pcbY={BOTTOM + 3.5} />

    {/* ======================================================== Silkscreen */}
    {/*
      Functional blocks: a silkscreen frame with a knocked-out title (white
      tab, text in solder-mask colour) inside its top-left corner. Frame edges follow the
      parts' courtyards; the PD frame is open at the bottom, where the USB-C
      socket sits on the board edge.
    */}
    <silkscreenpath
      strokeWidth={0.15}
      route={[
        { x: BUCK_X - 17.1, y: BOTTOM + 0.3 },
        { x: BUCK_X - 17.1, y: BUCK_Y + 5.9 },
        { x: BUCK_X + 8.6, y: BUCK_Y + 5.9 },
        { x: BUCK_X + 8.6, y: BOTTOM + 0.3 },
        { x: BUCK_X - 17.1, y: BOTTOM + 0.3 },
      ]}
    />
    <silkscreentext
      text="12V -> 5V BUCK"
      anchorAlignment="top_left"
      pcbX={BUCK_X - 17.1 + 0.33}
      pcbY={BUCK_Y + 5.9 - 0.33}
      fontSize={0.9}
      isKnockout
      knockoutPadding={0.25}
    />
    <silkscreenpath
      strokeWidth={0.15}
      route={[
        { x: USB_X - 5.6, y: BOTTOM + 0.3 },
        { x: USB_X - 5.6, y: BOTTOM + 21.2 },
        { x: USB_X + 6.6, y: BOTTOM + 21.2 },
        { x: USB_X + 6.6, y: BOTTOM + 0.3 },
      ]}
    />
    <silkscreentext
      text="USB-C PD 12V IN"
      anchorAlignment="top_left"
      pcbX={USB_X - 5.6 + 0.33}
      pcbY={BOTTOM + 21.2 - 0.33}
      fontSize={0.9}
      isKnockout
      knockoutPadding={0.25}
    />
    <silkscreentext text="SOL 1" pcbX={SOL_X[0]} pcbY={LABEL_BOTTOM_Y + 0.75} fontSize={1} />
    <silkscreentext text="SOL 2" pcbX={SOL_X[1]} pcbY={LABEL_BOTTOM_Y + 0.75} fontSize={1} />
    <silkscreentext text="BUTTON" pcbX={BTN_X} pcbY={LABEL_BOTTOM_Y + 0.75} fontSize={1} />
    <silkscreentext text="ESP32 USB" pcbX={LEFT + 5} pcbY={ESP_Y + 11} fontSize={1} />
  </board>
)
