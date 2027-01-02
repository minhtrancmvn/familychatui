import { useState } from 'react'
import { getModel } from '../data/app'
import { c, col, meta, oneLine, radius, row, text } from '../master/ds'
import { useApp } from './App'
import { ModelAvatar } from './Avatars'
import { Segmented } from './Controls'
import { Icon } from './Icon'

// Sample numbers for 30 days; the other periods take their part of them.
const DAILY = [12, 9, 15, 22, 18, 7, 11, 14, 19, 25, 21, 13, 8, 16, 20, 23, 17, 10, 12, 28, 31, 24, 15, 18, 22, 26, 19, 14, 21, 17]
const MODELS = [
  { id: '9r-combo', share: 0.46, failed: 4, pictures: 0 },
  { id: 'cx/gpt-6.3-astra', share: 0.27, failed: 2, pictures: 0 },
  { id: 'cx/gpt-image-2.6-flare', share: 0.14, failed: 1, pictures: 74 },
  { id: 'ds/deepseek-v4-pro', share: 0.13, failed: 0, pictures: 0 },
]

export interface UsageProps {
  /** loading: first load. failed: the numbers did not come. empty: nobody wrote in this period. */
  state?: 'ready' | 'loading' | 'failed' | 'empty'
}
/** The admin's view of how the family uses the app. Totals only: nothing per person. */
export function Usage({ state = 'ready' }: UsageProps) {
  const { t, wide, lang } = useApp()
  const [period, setPeriod] = useState('30')
  const [active, setActive] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const days = Number(period)
  const daily = state === 'empty' ? [] : Array.from({ length: days }, (_, i) => DAILY[(i + 90 - days) % 30])
  const total = daily.reduce((a, b) => a + b, 0)
  const n = (x: number) => x.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US')
  const date = (i: number) => new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, 0, 2) - (days - 1 - i) * 86400000))
  const failed = state === 'empty' ? 0 : Math.round((total / 527) * 7)
  const stats = [
    { label: t('usage.messages'), value: n(total), note: t('usage.newChats', { n: Math.round(total / 6) }) },
    { label: t('usage.failed'), value: n(failed), note: t('usage.failedShare', { pct: `${total ? Math.round((failed / total) * 100) : 0}%`, n: n(total) }) },
    { label: t('usage.picturesMade'), value: n(Math.round(total * 0.14)), note: '' },
    { label: t('usage.active'), value: state === 'empty' ? '0' : '4', note: t('usage.ofProfiles', { n: 4 }) },
  ]
  const top = 50
  return (
    <div style={col(20)} {...meta('usage', { state, period })}>
      <div>
        <Segmented label={t('usage.period')} value={period} onChange={(v) => (setPeriod(v), setActive(null))} options={['7', '30', '90'].map((value) => ({ value, label: t('usage.days', { n: value }) }))} />
      </div>
      {state === 'failed' && <p style={{ color: c('danger'), ...text('label-regular') }}>{t('usage.loadFailed')}</p>}
      {state === 'loading' && <p style={{ color: c('muted'), ...text('label-regular') }}>{t('loading')}</p>}
      {(state === 'ready' || state === 'empty') && (
        <div style={col(24)}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${wide ? 4 : 2}, minmax(0, 1fr))`, gap: 8 }}>
            {stats.map((s) => (
              <div key={s.label} style={{ padding: 12, borderRadius: radius('medium'), backgroundColor: c('surface-2') }} {...meta('stat')}>
                <div style={{ color: c('muted'), ...text('caption-regular') }}>{s.label}</div>
                <div style={{ marginTop: 4, ...text('number') }}>{s.value}</div>
                {s.note && <div style={{ marginTop: 2, color: c('muted'), ...text('caption-regular') }}>{s.note}</div>}
              </div>
            ))}
          </div>
          <div>
            <h3 style={text('label-semibold')}>{t('usage.perDay')}</h3>
            {state === 'empty' ? (
              <p style={{ marginTop: 8, color: c('muted'), ...text('label-regular') }}>{t('usage.none')}</p>
            ) : (
              <>
                <div style={{ position: 'relative', height: 44 }}>
                  {active !== null && (
                    <div style={{ position: 'absolute', bottom: 4, left: `clamp(40px, ${((active + 0.5) / days) * 100}%, calc(100% - 40px))`, transform: 'translateX(-50%)', whiteSpace: 'nowrap', padding: '4px 8px', borderRadius: radius('small'), border: `1px solid ${c('border')}`, backgroundColor: c('surface'), ...text('caption-regular') }}>
                      <b style={text('label-semibold')}>{n(daily[active])}</b> <span style={{ color: c('muted') }}>{date(active)}</span>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div onPointerLeave={() => setActive(null)} role="img" aria-label={t('usage.chartLabel', { from: date(0), to: date(days - 1) })} style={{ flex: 1, height: 144, display: 'flex', alignItems: 'flex-end', gap: 2, borderTop: `1px solid ${c('border')}`, borderBottom: `1px solid ${c('border')}` }} {...meta('bar chart', { days })}>
                    {daily.map((v, i) => (
                      <div key={i} onPointerEnter={() => setActive(i)} style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <div style={{ width: '100%', maxWidth: 24, height: `${(v / top) * 100}%`, borderRadius: '4px 4px 0 0', backgroundColor: c('chart'), opacity: active !== null && active !== i ? 0.5 : 1 }} />
                      </div>
                    ))}
                  </div>
                  <div style={col(0, { justifyContent: 'space-between', margin: '-8px 0', textAlign: 'right', color: c('muted'), ...text('caption-regular') })}>
                    <span>{top}</span>
                    <span>0</span>
                  </div>
                </div>
                <div style={row(0, { justifyContent: 'space-between', marginTop: 6, paddingRight: 24, color: c('muted'), ...text('caption-regular') })}>
                  <span>{date(0)}</span>
                  <span>{date(days - 1)}</span>
                </div>
                <button type="button" aria-expanded={table} onClick={() => setTable(!table)} style={{ ...row(6), minHeight: wide ? 32 : 44, marginTop: 8, color: c('muted'), ...text('label-regular') }}>
                  <Icon name={table ? 'chevron-down' : 'chevron-right'} size={14} />
                  {t('usage.showTable')}
                </button>
                {table && (
                  <div style={{ maxWidth: 320, ...text('label-regular') }}>
                    {daily.map((v, i) => (
                      <div key={i} style={row(0, { justifyContent: 'space-between', padding: '4px 0', borderTop: `1px solid ${c('border')}` })}>
                        <span>{date(i)}</span>
                        <span>{n(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          {state === 'ready' && (
            <div>
              <h3 style={{ marginBottom: 12, ...text('label-semibold') }}>{t('usage.byModel')}</h3>
              <ul style={col(12)}>
                {MODELS.map((m) => {
                  const model = getModel(m.id)
                  const bar = (
                    <div style={{ height: 8, flex: 1, overflow: 'hidden', borderRadius: radius('full'), backgroundColor: c('surface-2') }}>
                      <div style={{ width: `${(m.share / MODELS[0].share) * 100}%`, height: '100%', borderRadius: radius('full'), backgroundColor: c('chart') }} />
                    </div>
                  )
                  return (
                    <li key={m.id} {...meta('model usage')}>
                      <div style={row(12)}>
                        <div style={row(8, wide ? { width: 208 } : { flex: 1, minWidth: 0 })}>
                          <ModelAvatar model={model} size={28} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ ...oneLine, ...text('label-medium') }}>{model.name}</div>
                            <div style={{ color: c('muted'), ...text('caption-regular') }}>
                              {m.failed > 0 && <span style={{ color: c('danger') }}>{t('usage.failedCount', { n: Math.max(1, Math.round((m.failed * total) / 527)) })}</span>}
                              {m.pictures > 0 && ` · ${t('usage.pictures', { n: Math.round((m.pictures * total) / 527) })}`}
                            </div>
                          </div>
                        </div>
                        {wide && bar}
                        <div style={text('label-regular')}>
                          <b style={text('label-semibold')}>{n(Math.round(total * m.share))}</b> <span style={{ color: c('muted'), ...text('caption-regular') }}>{t('usage.replies')}</span>
                        </div>
                      </div>
                      {!wide && <div style={{ display: 'flex', marginTop: 6 }}>{bar}</div>}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {state === 'ready' && (
            <div>
              <h3 style={text('label-semibold')}>{t('usage.errors')}</h3>
              <ul style={{ marginTop: 4 }}>
                {[['5', 'HTTP 503'], ['2', 'The reply took too long and was cut off.']].map(([count, error], i) => (
                  <li key={error} style={{ display: 'flex', gap: 12, padding: '8px 0', borderTop: i ? `1px solid ${c('border')}` : undefined, ...text('label-regular') }}>
                    <span style={{ width: 32, textAlign: 'right', ...text('label-semibold') }}>{count}×</span>
                    <span style={{ color: c('muted') }}>{error}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
