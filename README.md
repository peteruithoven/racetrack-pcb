# Racetrack: 4-lane race timer board (tscircuit)

A dome button drops the starting gate (2 solenoids) and starts 4 timers. A
TCRT5000 at the end of each lane stops that lane's time, shown on a 4-digit
display per lane.

![3D view of the board: four display outlines along the top, the XL7219 drivers under them, the ESP32-S3 SuperMini headers bottom left, the sensor, solenoid and button sockets along the bottom edge, and the framed power blocks bottom right](docs/3d-view.webp)

216 × 52 mm, 2 layers, GND pour on the bottom. All SMD parts are on the top
side for JLCPCB assembly. You hand-solder only the through-hole parts: the
4 displays, the 2 ESP32 female headers and the 8 JST XH connectors.

Every cable enters from the bottom edge, so the board can sit in a box with
holes in one side. The ESP32's own USB-C (for programming) faces the left
edge, 7 mm in.

```
 ┌──────────┬──────────┬──────────┬──────────┐
 │  DS1     │  DS2     │  DS3     │  DS4     │   displays face up
 └──────────┴──────────┴──────────┴──────────┘
            U1          U2         U3   U4      buck  PD   (XL7219)
  ⊏┌─────┐
   │ESP32│     ⊔    ⊔    ⊔    ⊔     ⊔    ⊔    ⊔             ⊔
   └─────┘     L1   L2   L3   L4  SOL1 SOL2  BTN         USB-C
```

Bottom edge, left to right: LANE 1–4 (J11–J14, 16 mm pitch), SOL 1 (J2),
SOL 2 (J3), BUTTON (J4), and USB-C 12V PD (J1) in the bottom-right corner.
Each socket's label is printed just inboard of its pins, so it stays readable
with the socket soldered on. The sensor sockets also show LED / OUT / GND.

Build: `bunx tsci build`. Checks: `tsci check netlist`, `tsci check placement`,
`tsci check schematic-placement`, `tsci check shorts`, `tsci check pcb-style`.

## Off-board parts

The board is built for these parts (all from Tinytronics):

| Qty | Part | Connects to | Notes |
| --- | --- | --- | --- |
| 1 | [ESP32-S3 SuperMini](https://www.tinytronics.nl/en/development-boards/microcontroller-boards/with-wi-fi/esp32-s3-supermini-development-board) | U6, plugged into 2× 1x9 female headers | ~24 × 18 mm, USB-C with native USB (no USB-serial chip), Wi-Fi + BLE. Two rows of 9 pins, 15.24 mm apart. Pin order from the vendor schematic, see `lib/Esp32S3SuperMini.tsx`. Its 5V pin gets the board's 5V through D3 (~4.7V); its own regulator makes 3.3V from that |
| 2 | [Solenoid push-pull 12V JF-0530B](https://www.tinytronics.nl/en/mechanics-and-actuators/solenoids/solenoids/solenoid-push-pull-12v-300ma-jf-0530b) | J2 (SOL 1), J3 (SOL 2) | Despite the "300mA" in its name, it draws **~800 mA at 12V** and is meant for short pulses only. 10 mm stroke, 5 N. No polarity, so either wire goes to either pin. Both share Q1 and fire together: pulse them (~0.2–0.5 s) to drop the starting bar, don't hold them on |
| 4 | [TCRT5000 reflective IR sensor](https://www.tinytronics.nl/en/sensors/optical/infrared/optical-reflection-sensor-infrared-ir-950nm-tcrt5000) | J11–J14 (LANE 1–4) | Bare 4-pin part, no comparator board. Wire it with 3 cores: **LED** = LED anode (220Ω on the board gives ~17 mA), **OUT** = phototransistor collector (10k pull-up to 3V3 on the board), **GND** = LED cathode and phototransistor emitter joined at the sensor. OUT goes low when a car reflects the IR. GPIO7/6/5/4 are also ADC1 pins, so the firmware can read OUT as analogue and tune the threshold. Works best a few mm under or above the car |
| 1 | Big dome button | J4 (BUTTON) | Normally-open contact between BTN and GND. Pulled up to 3V3 with RC debounce on the board. A lamp in the button isn't wired |
| 4 | [Segment display, 4 characters with colon, red](https://www.tinytronics.nl/en/displays/segments/segment-display-4-characters-with-dubble-dot-red) | DS1–DS4 | 0.56", 14 pins, **common cathode**: checked against the circuit diagram on the product page. Digit cathodes on pins 14/11/10/6, segments A–G/DP on 13/9/4/2/1/12/5/3, colon anode on pin 8 and cathode on pin 7. That matches `lib/ClockDisplay4.tsx` pin for pin. Not yet checked: the physical pin rows (two rows of 7, 15.24 mm apart) |
| 1 | USB-C PD charger, ≥30W | J1 | Must offer **12V at ≥2.5A**. Many 20W chargers only give 12V at 1.67A, which is too little when the solenoids fire |

## Power

- **USB-C PD, 12V** (J1, U7 CH224A): the CH224A asks the charger for 12V.
  R40 = 24k on CFG1 selects 12V (6.8k = 9V, 56k = 15V, 120k = 20V). Until the
  charger agrees, VBUS is 5V. The charger must offer 12V PD at ≥2.5A (see Power budget).
  PG (open drain, low = 12V negotiated) goes to GPIO9 with a 10k pull-up to
  3V3, so the firmware can refuse to fire the solenoids without 12V.
- **5V buck** (U8 LMR51430, 3A): values from TI's datasheet table for 5V at
  500 kHz: L1 6.8µH, 2× 22µF out. Feedback is 22k / 3k (both JLCPCB basic
  parts) instead of TI's 100k / 13.7k: same ratio, 0.6 V × (1 + 22/3) = 5.0V.
- **ESP32**: its 5V pin is fed from 5V through D3 (Schottky), so plugging in
  the ESP32's USB while the board is unpowered does not try to power the
  displays from your computer. The SuperMini's 5V pin is its USB VBUS line
  directly; with both powered, the USB side (5.0V) sits above D3's output
  (~4.7V), so hardly any current flows back into the computer.

## Parts

| Ref | Part | LCSC | Notes |
| --- | --- | --- | --- |
| J1 | USB-C 6-pin power-only receptacle (TYPE-C 6P), right angle | C456012 | Power only: no data lines. Imported footprint (`imports/TYPE_C_6P.tsx`) |
| U7 | CH224A (ESSOP-10) | C42459160 | USB PD sink, 12V |
| C20 | 1µF 50V 0603 | C15849 | CH224A VHV |
| C21 | 22µF 25V 0805 | C45783 | VBUS |
| R40, R41 | 24k, 10k 0603 | C23352, C25804 | CFG1 = 12V; PG pull-up |
| U8 | LMR51430XDDCR (SOT-23-6) | C5185863 | 12V → 5V, 3A |
| L1 | SMMS0630-6R8M, 6.8µH 6A | C128690 | Flagged as possibly low stock: any 6.8µH ≥4A shielded 7×7 inductor fits |
| C22, C23 | 4.7µF 0805 | C1779 | Buck input |
| C24, C25 | 100nF 0603 | C14663 | Buck input HF, bootstrap |
| C26, C27 | 22µF 25V 0805 | C45783 | Buck output |
| R42, R43 | 22k, 3k 0603 | C31850, C4211 | Feedback (5.0V), both basic |
| U6 | ESP32-S3 SuperMini on 2× 1x9 female header (2.54 mm) | | Hand-soldered, no LCSC number. Rows 15.24 mm apart (`ROW_SPACING` in `lib/Esp32S3SuperMini.tsx`) |
| D3 | B5819W (SOD-123) | C8598 | ESP32 5V back-feed protection |
| U1–U4 | XL7219 (SOP-24 300 mil) | C561315 | One per display, daisy-chained. Pin-compatible MAX7219 clone, ~$0.62 vs ~$3.48 for the MAX7219CWG+T (C9964) |
| R1–R4 | 10k 0603 | C25804 | Rset |
| C1–C4 | 100nF 0603 | C14663 | MAX7219 decoupling |
| C5–C8 | 10µF 0805 | C15850 | MAX7219 bulk decoupling |
| DS1–DS4 | 0.56" 4-digit clock display, common cathode, 14 pin | | Tinytronics "4 characters with dubble dot". Pins 1–7 bottom row, 8–14 top row, rows 15.24 mm apart |
| U5 | SN74AHCT125DR (SOIC-14) | C155176 | 3.3V → 5V for MOSI/CLK/LOAD and the solenoid gate |
| C10 | 100nF 0603 | C14663 | U5 decoupling |
| Q1 | AO3400A (SOT-23) | C20917 | Basic part. 30V 5.7A N-MOSFET, ~30 mΩ at 4.5V. Switches both solenoids, gate driven at 5V by U5 |
| R9, R10, R44 | 100Ω, 10k, 10k 0603 | C22775, C25804 | Gate resistor, gate pull-down, GPIO13 pull-down (solenoids off during boot) |
| D1, D2 | SS34 (SMA) | C8678 | Flyback, one per solenoid |
| J2, J3 | JST XH 2-pin side entry (S2B-XH-A) | C157931 | Solenoids: pin 1 (+) 12V, pin 2 to Q1 drain |
| J4 | JST XH 2-pin side entry (S2B-XH-A) | C157931 | Dome button: BTN, GND |
| R30, C11 | 10k, 100nF 0603 | C25804, C14663 | Button pull-up to 3V3 and debounce |
| J11–J14 | JST XH 3-pin side entry (S3B-XH-A) | C157928 | TCRT5000: LED+, OUT, GND |
| R11–R14 | 220Ω 0805 | C17557 | TCRT5000 LED from 5V (~17 mA) |
| R21–R24 | 10k 0603 | C25804 | OUT pull-up to 3V3 |

## Signals

| ESP32 | Function |
| --- | --- |
| GPIO11 / GPIO12 / GPIO10 | MOSI / CLK / LOAD, via U5 to the XL7219 chain (U1 DIN first). These are the S3's default FSPI pins |
| GPIO13 | Solenoids (high = gate drops), via U5 |
| GPIO8 | Start button (active low) |
| GPIO9 | PD good (low = 12V negotiated) |
| GPIO7 / 6 / 5 / 4 | Lane 1 / 2 / 3 / 4 sensor (ADC1 pins, external pull-ups on board) |
| GPIO1 / 2 / 3, TX, RX | Free, on the module's pins |

## Display wiring

MAX7219 DIG0–DIG3 drive display digits 1–4; DIG4 drives the colon cathode and
the colon anode is on SEG DP. Light the colon by setting the DP bit of the
DIG4 register (address 0x05). DIG5–DIG7 are unused: set the scan limit to 5 digits
(register 0x0B = 0x04).

## Cost

Parts JLCPCB places that are **extended** (each unique one adds a ~$3 loading
fee): J1 USB-C, L1, U1–U4 XL7219, U5 74AHCT125, U7 CH224A, U8 LMR51430.
Everything else is a basic part. None of those six has a basic equivalent at
JLCPCB. The hand-soldered parts (XH connectors, ESP32 headers) are unticked,
so they add no fee.

## Placement notes

The ESP32-S3 SuperMini sits in the bottom-left corner. It rides 8.5 mm up on
its female headers, so U5, C10, R44 and D3 sit underneath it and its
courtyard only covers the two header rows. Its USB-C end is 7 mm in from the
left edge, so the corner mounting hole stays; a USB-C plug still fits because
the module sits that high.

The drivers sit in one row under the displays (`MAX_X`): U2–U4 centred under
their display, U1 right of the ESP32's headers. The power section sits in the
bottom-right corner below U4: the PD trigger (U7 and its parts) above the
USB-C socket, the buck (U8, L1 and their parts) left of it (`BUCK_X`,
`BUCK_Y`). The sockets run
along the bottom edge. Each sensor lane's two resistors stand in the gap left
of its socket, and the solenoid MOSFET cluster (`GATE_X`, `GATE_Y`) sits
between lane 4 and SOL 1, so nothing else is stacked above the sockets.
12V (VBUS) and the solenoid return (SOL_N) are 0.6 mm traces, plenty for the
~1.6 A pulses.

Each power block has a silkscreen frame with a knocked-out title in its
top-left corner ("USB-C PD 12V IN" and "12V -> 5V BUCK"), so you can see which parts
belong together. The PD frame is open at the bottom, where the USB-C socket
sits on the board edge.

## Ordering at JLCPCB

Export Gerbers, BOM and pick-and-place (CPL) from `tsci dev` (export menu).
Vias are 0.3 mm drill / 0.6 mm pad, which is JLCPCB's standard via option
("0.3mm/(0.4/0.45mm)"), so they cost nothing extra.

- **PCB**: FR-4, 2 layers, 1.6 mm, 1 oz, tented vias. LeadFree HASL is
  easier to hand-solder later than OSP.
- **Assembly**: Standard PCBA, top side, "Confirm Parts Placement: Yes" for
  the first order. Edge rails go on the short sides, away from the ports.
- **Hand-solder parts yourself**: after you upload the BOM and CPL, JLCPCB lists
  every part with a checkbox. Untick DS1–DS4, U6, J2–J4 and J11–J14.
  DS1–DS4 and U6 have no LCSC number, so they show up unmatched anyway.

## Check before ordering

- **Display pin rows**: the circuit diagram on the Tinytronics page confirms
  common cathode and the pinout in `lib/ClockDisplay4.tsx`. Still check on
  the dimension drawing, or with calipers on a real display, that the pins
  are two rows of 7 at 2.54 mm pitch with the rows 15.24 mm apart.
- **ESP32 footprint**: the pin order comes from the SuperMini schematic and the
  15.24 mm row spacing from the (C3) SuperMini dimension drawing. Before
  ordering, hold a SuperMini against a 1:1 print of the PCB, and check that
  TX and 5V sit at the USB-C end.
- **Stock**: check that L1 (C128690) and the XL7219 (C561315, ~900 in stock
  when this was written) are in stock when ordering; JLCPCB stock changes daily.
- **Footprints**: the CH224A, LMR51430, AO3400A and SS34 pad numbering was
  checked against their datasheets. Still check part orientation in JLCPCB's
  placement preview before you confirm the order.
- **C22/C23 voltage**: C1779 is rated 25V. That's fine for 12V. Pick a 50V part
  if you ever want 20V PD.
- **Power budget** (worst case, everything at once): 4 drivers × ~320 mA
  (Rset = 10k, all 8 segments lit) + ESP32 ~250 mA + sensor LEDs ~70 mA ≈
  1.6A at 5V, inside the buck's 3A. That's ~0.75A at 12V, plus 2 × ~0.8A
  for the solenoids ≈ **2.4A at 12V (~29W)** for the length of the pulse. A
  charger giving 12V at 2.5A or more covers it. For margin, the firmware can
  lower the display intensity (register 0x0A) while the solenoids fire, or
  use a 45W+ charger.
- **Solenoid duty**: the JF-0530B is for short pulses. The firmware should
  switch GPIO13 off again after the bar has dropped, and only fire when PG
  (GPIO9) shows 12V was negotiated.
