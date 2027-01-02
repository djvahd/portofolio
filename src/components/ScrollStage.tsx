import { motion, useTransform, type MotionValue } from 'framer-motion'

// Placeholder scribble (1180 x 775, the proportions of a big signature): swap this path for
// the real signature. Any set of strokes works; they are drawn one after another.
const SIGNATURE_PATH =
  'M20 625C150 650 330 610 560 520C760 440 930 330 1040 215C1090 150 1060 90 990 100C900 112 790 190 700 280L880 8M880 8L395 760M395 760L520 725C640 690 800 640 920 560C960 530 1000 520 1030 540C1060 560 1000 600 960 610L1160 505'

/** The signature, drawn stroke by stroke as the scroll finishes. */
export function Signature({ progress }: { progress: MotionValue<number> }) {
  const draw = useTransform(progress, [0.55, 0.95], [0, 1])
  const visible = useTransform(draw, (v) => (v > 0.001 ? 1 : 0))
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 1180 775"
      fill="none"
      style={{ opacity: visible }}
      className="pointer-events-none absolute left-1/2 top-1/2 z-[4] w-[90vw] -translate-x-1/2 -translate-y-1/2 landscape:w-[min(61.5vw,117vh)]"
    >
      <motion.path
        d={SIGNATURE_PATH}
        stroke="var(--accent)"
        strokeWidth={24}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: draw }}
      />
    </motion.svg>
  )
}
