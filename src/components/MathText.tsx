import katex from 'katex'
import 'katex/dist/katex.min.css'

export function MathText({ value }: { value: string }) {
  const tex = value
    .trim()
    .replace(/^\$+|\$+$/g, '')
    .replaceAll('log ', (match, offset, text) => (text[offset - 1] === '\\' ? match : '\\log '))
  return (
    <span
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, {
          trust: false,
          throwOnError: false,
          maxExpand: 150,
          maxSize: 5,
          strict: 'ignore',
          errorColor: '#cdd4df',
        }),
      }}
    />
  )
}
export function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(/(\$[^$\n]+\$|`[^`\n]+`)/g).map((part, i) => {
        if (i % 2 === 0) return part
        return part.startsWith('$') ? (
          <MathText key={i} value={part} />
        ) : (
          <code key={i}>{part.slice(1, -1)}</code>
        )
      })}
    </>
  )
}
