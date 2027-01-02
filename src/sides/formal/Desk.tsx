import { forwardRef } from 'react'
import type { Device } from '../../data/formal'

type Box = [x: number, y: number, w: number, h: number]

const screens: Record<Device, Box> = {
  monitor: [214, 186, 336, 189],
  laptop: [592, 334, 176, 110],
  phone: [93, 384, 52, 92],
}
// rapi-rapi's picture shows a phone beside text: only its screen belongs on this phone
const areas: Record<Device, Box> = { ...screens, phone: [57, 367, 240, 135] }

export interface Picture {
  slug: string
  device: Device
  image: string
}

interface Props {
  pictures: Picture[]
  /** The slug each screen is showing */
  shown: Record<Device, string | undefined>
  /** Whether the pictures may be fetched yet */
  load: boolean
}

/** The desk of the formal side, drawn flat. Decoration only: the list carries the content. */
export const Desk = forwardRef<SVGSVGElement, Props>(function Desk({ pictures, shown, load }, ref) {
  const screen = (device: Device) =>
    pictures
      .filter((p) => p.device === device)
      .map((p) => {
        const [x, y, width, height] = areas[device]
        return (
          <image
            key={p.slug}
            className={shown[device] === p.slug ? 'on' : undefined}
            href={load ? p.image : undefined}
            x={x}
            y={y}
            width={width}
            height={height}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#work-desk-${device})`}
          />
        )
      })

  return (
    <svg ref={ref} viewBox="0 0 900 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(screens) as Device[]).map((device) => {
          const [x, y, width, height] = screens[device]
          return (
            <clipPath key={device} id={`work-desk-${device}`}>
              <rect x={x} y={y} width={width} height={height} rx={device === 'phone' ? 5 : 2} />
            </clipPath>
          )
        })}
      </defs>
      <g data-cam transform="translate(450 350) scale(1) translate(-450 -330)">
        {/* lamp and its light */}
        <g className="work-drop" data-drop>
          <path d="M700-400V62" stroke="#1d181c" strokeWidth="3" />
          <rect x="690" y="56" width="20" height="12" rx="3" fill="#5e5963" />
          <path d="M664 104c0-26 15-42 36-42s36 16 36 42z" fill="#1d181c" />
          <path d="M668 104h64L820 490H580z" fill="#fafafb" opacity=".5" />
        </g>
        {/* monitor on its stand */}
        <g className="work-drop" data-drop>
          <path d="M356 380h52l6 92h-64z" fill="#5e5963" />
          <rect x="356" y="394" width="52" height="8" fill="#1d181c" opacity=".28" />
          <rect x="306" y="464" width="152" height="12" rx="4" fill="#5e5963" />
          <rect x="200" y="172" width="364" height="222" rx="10" fill="#1d181c" />
          {screen('monitor')}
          <circle cx="382" cy="385" r="2.5" fill="#e4e3e8" />
        </g>
        {/* laptop: lid, hinge, base */}
        <g className="work-drop" data-drop>
          <rect x="580" y="322" width="200" height="134" rx="8" fill="#5e5963" />
          <rect x="592" y="334" width="176" height="110" rx="2" fill="#1d181c" />
          {screen('laptop')}
          <circle cx="680" cy="328" r="1.8" fill="#1d181c" />
          <rect x="612" y="450" width="136" height="6" rx="2" fill="#7a7581" />
          <path d="M566 456h228l10 14a6 6 0 0 1-5 6H561a6 6 0 0 1-5-6z" fill="#1d181c" />
          <path d="M658 456h44a5 5 0 0 1-5 5h-34a5 5 0 0 1-5-5z" fill="#5e5963" />
        </g>
        {/* phone on a stand, with the pens beside it */}
        <g className="work-drop" data-drop>
          <g strokeLinecap="round" strokeWidth="4">
            <path d="M173 440 167 404" stroke="#a81c2a" />
            <path d="M180 440v-42" stroke="#1d181c" />
            <path d="M186 440 193 410" stroke="#7a7581" />
          </g>
          <path d="M165 436h30v35a5 5 0 0 1-5 5h-20a5 5 0 0 1-5-5z" fill="#5e5963" />
          <path d="M96 476h46l-8-20h-30z" fill="#7a7581" />
          <g transform="translate(0 -8)">
            <rect x="88" y="376" width="62" height="108" rx="10" fill="#1d181c" />
            {screen('phone')}
          </g>
        </g>
        {/* mug */}
        <g className="work-drop" data-drop>
          <rect x="816" y="428" width="36" height="48" rx="4" fill="#a81c2a" />
          <path d="M852 438h8a10 10 0 0 1 0 24h-8" fill="none" stroke="#a81c2a" strokeWidth="6" />
        </g>
        {/* books */}
        <g className="work-drop" data-drop>
          <rect x="-90" y="452" width="130" height="24" rx="3" fill="#a81c2a" />
          <rect x="-78" y="430" width="112" height="22" rx="3" fill="#1d181c" />
          <path d="M22 452v24M8 452v24M16 430v22" stroke="#e4e3e8" strokeWidth="3" />
        </g>
        {/* table */}
        <rect x="-600" y="476" width="2100" height="18" fill="#1d181c" />
        <path d="M60 494 24 900M840 494l36 406" stroke="#1d181c" strokeWidth="10" />
      </g>
    </svg>
  )
})
