// Required CSB citation (API.Bible terms). Shown wherever CSB text is displayed.
export function Citation({ copyright }: { copyright: string }) {
  return (
    <p className="text-xs" style={{ color: 'var(--muted)' }}>
      Scripture quotations marked (CSB) are taken from the Christian Standard Bible®, {copyright}.
      Used by permission. All rights reserved. Christian Standard Bible® and CSB® are federally registered
      trademarks of Holman Bible Publishers. Scripture via{' '}
      <a className="underline" href="https://api.bible" target="_blank" rel="noreferrer">API.Bible</a>.
    </p>
  )
}
