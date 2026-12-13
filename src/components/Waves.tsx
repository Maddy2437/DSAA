import { memo } from 'react'
// A family of interpolated curves with highlighted sample points.
export const Waves = memo(function Waves() {
  return (
    <div aria-hidden="true" className="waves">
      {[false, true].map((right) => (
        <svg
          key={String(right)}
          viewBox="0 0 560 405"
          preserveAspectRatio="none"
          className={right ? 'right-wave' : 'left-wave'}
        >
          <defs>
            <linearGradient id={right ? 'right' : 'left'}>
              <stop stopColor="#13f8ae" stopOpacity=".65" />
              <stop offset=".47" stopColor="#1dc99b" stopOpacity=".35" />
              <stop offset="1" stopColor="#10b78c" stopOpacity="0" />
            </linearGradient>
          </defs>
          {Array.from({ length: 36 }, (_, i) => {
            const t = i / 35
            const d = right
              ? 'M-10 ' +
                (90 + 150 * t) +
                ' C 122 ' +
                (55 + 290 * t) +
                ' 185 ' +
                (379 - 210 * t) +
                ' 310 ' +
                (233 + 37 * t) +
                ' S455 122 570 ' +
                (150 + 130 * t)
              : 'M-10 ' +
                (110 + 152 * t) +
                ' C 87 ' +
                (345 + 120 * t) +
                ' 182 ' +
                (35 + 230 * t) +
                ' 318 ' +
                (187 + 108 * t) +
                ' S440 331 570 ' +
                (219 + 120 * t)
            return (
              <path
                key={i}
                d={d}
                stroke={'url(#' + (right ? 'right' : 'left') + ')'}
                fill="none"
                strokeWidth=".8"
              />
            )
          })}
          {[
            [39, 86],
            [101, 159],
            [128, 295],
            [68, 276],
            [253, 128],
            [203, 232],
            [162, 84],
            [335, 221],
            [19, 355],
            [179, 343],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={right ? 420 - y : y}
              r={i % 3 === 0 ? 2.3 : 1.45}
              fill="#30f1ae"
              opacity={0.85 - i * 0.06}
            />
          ))}
        </svg>
      ))}
    </div>
  )
})
