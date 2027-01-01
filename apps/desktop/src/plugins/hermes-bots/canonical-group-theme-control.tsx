import { useId, useState } from 'react'

import {
  CANONICAL_GROUP_ACCENTS,
  type CanonicalGroupAccent,
  type CanonicalGroupAgentStyle,
  type CanonicalGroupBackground,
  canonicalGroupBackgroundStyle,
  type CanonicalGroupEffect,
  type CanonicalGroupTheme,
  defaultCanonicalGroupTheme
} from './canonical-group-theme'
import type { CanonicalRoomMember } from './canonical-groups'

const BACKGROUNDS: Array<{ id: CanonicalGroupBackground; label: string; color: string }> = [
  { id: 'midnight', label: 'Midnight', color: '#0b1020' },
  { id: 'ocean', label: 'Ocean', color: '#071923' },
  { id: 'ember', label: 'Ember', color: '#1b1111' },
  { id: 'forest', label: 'Forest', color: '#0d1b17' }
]
const EFFECTS: Array<{ id: CanonicalGroupEffect; label: string }> = [
  { id: 'aurora', label: 'Aurora glow' },
  { id: 'grid', label: 'Subtle grid' },
  { id: 'none', label: 'None' }
]
const STYLES: Array<{ id: CanonicalGroupAgentStyle; label: string }> = [
  { id: 'stripe', label: 'Accent stripe' },
  { id: 'bubble', label: 'Tinted bubble' },
  { id: 'name', label: 'Name color only' }
]

export function CanonicalGroupThemeControl({ appearance, members, onChange }: {
  appearance: CanonicalGroupTheme
  members: readonly CanonicalRoomMember[]
  onChange: (next: CanonicalGroupTheme) => void
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  const update = (patch: Partial<CanonicalGroupTheme>) => onChange({ ...appearance, ...patch })

  const setAgentColor = (memberId: string, color: string) => {
    const agentColors = { ...appearance.agentColors }

    if (color === 'auto') {delete agentColors[memberId]} else {agentColors[memberId] = color as CanonicalGroupAccent}
    update({ agentColors })
  }

  const setAgentStyle = (memberId: string, style: string) => {
    const agentStyles = { ...appearance.agentStyles }

    if (style === 'default') {delete agentStyles[memberId]} else {agentStyles[memberId] = style as CanonicalGroupAgentStyle}
    update({ agentStyles })
  }

  return <div className="relative shrink-0">
    <button aria-controls={panelId} aria-expanded={open} aria-label="Group appearance" className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-(--ui-stroke-tertiary) px-2.5 text-xs font-medium text-(--ui-text-secondary) transition-colors hover:bg-(--chrome-action-hover) hover:text-foreground focus-visible:outline-2 focus-visible:outline-(--accent)" onClick={() => setOpen(value => !value)} type="button">
      <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-white/30" style={canonicalGroupBackgroundStyle(appearance)} />
      Theme
    </button>
    {open && <section aria-label="Group appearance settings" className="absolute right-0 top-[calc(100%+0.5rem)] z-30 grid w-[min(22rem,calc(100vw-2rem))] gap-4 rounded-xl border border-(--ui-stroke-secondary) bg-(--ui-bg-secondary) p-4 text-foreground shadow-2xl" id={panelId} onKeyDown={event => { if (event.key === 'Escape') {setOpen(false)} }} role="dialog">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Group appearance</h2>
          <p className="mt-0.5 text-xs text-(--ui-text-tertiary)">Customize this room without changing other chats.</p>
        </div>
        <button aria-label="Close group appearance" className="rounded-md px-2 py-1 text-xs text-(--ui-text-secondary) hover:bg-(--chrome-action-hover)" onClick={() => setOpen(false)} type="button">Close</button>
      </header>

      <fieldset className="grid gap-2">
        <legend className="text-xs font-semibold text-(--ui-text-secondary)">Chat background</legend>
        <div className="grid grid-cols-4 gap-2">
          {BACKGROUNDS.map(option => <button aria-checked={appearance.background === option.id} className="grid min-w-0 gap-1 rounded-lg border border-(--ui-stroke-tertiary) p-1.5 text-left text-[0.6875rem] text-(--ui-text-secondary) aria-checked:border-(--accent) aria-checked:text-foreground" key={option.id} onClick={() => update({ background: option.id })} role="radio" type="button">
            <span aria-hidden="true" className="h-7 w-full rounded-md border border-white/10" style={{ backgroundColor: option.color }} />
            <span className="truncate">{option.label}</span>
          </button>)}
        </div>
        <label className="flex items-center justify-between gap-3 rounded-lg border border-(--ui-stroke-tertiary) px-2.5 py-2 text-xs text-(--ui-text-secondary)">
          Custom background color
          <input aria-label="Custom background color" className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent p-0" onChange={event => update({ background: 'custom', customBackground: event.target.value })} type="color" value={appearance.customBackground} />
        </label>
      </fieldset>

      <label className="grid gap-1.5 text-xs font-semibold text-(--ui-text-secondary)">
        Background effect
        <select aria-label="Background effect" className="rounded-lg border border-(--ui-stroke-tertiary) bg-(--ui-bg-primary) px-2.5 py-2 font-normal text-foreground" onChange={event => update({ effect: event.target.value as CanonicalGroupEffect })} value={appearance.effect}>
          {EFFECTS.map(effect => <option key={effect.id} value={effect.id}>{effect.label}</option>)}
        </select>
      </label>

      <fieldset className="grid gap-2">
        <legend className="text-xs font-semibold text-(--ui-text-secondary)">Agent colors and message styles</legend>
        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
          {members.map(member => {
            const memberId = member.member_id
            const name = member.display_name || member.handle || member.member_id

            return <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 rounded-lg border border-(--ui-stroke-tertiary) p-2" key={memberId}>
              <span className="truncate text-xs font-medium" title={name}>{name}</span>
              <select aria-label={`Color for ${name}`} className="max-w-28 rounded-md border border-(--ui-stroke-tertiary) bg-(--ui-bg-primary) px-2 py-1 text-xs text-foreground" onChange={event => setAgentColor(memberId, event.target.value)} value={appearance.agentColors[memberId] ?? 'auto'}>
                <option value="auto">Auto</option>
                {Object.entries(CANONICAL_GROUP_ACCENTS).map(([id, color]) => <option key={id} value={id}>{id[0].toUpperCase() + id.slice(1)}</option>)}
              </select>
              <label className="col-span-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-[0.6875rem] text-(--ui-text-tertiary)">
                Message style
                <select aria-label={`Message style for ${name}`} className="rounded-md border border-(--ui-stroke-tertiary) bg-(--ui-bg-primary) px-2 py-1 text-xs text-foreground" onChange={event => setAgentStyle(memberId, event.target.value)} value={appearance.agentStyles[memberId] ?? 'stripe'}>
                  {STYLES.map(style => <option key={style.id} value={style.id}>{style.label}</option>)}
                </select>
              </label>
            </div>
          })}
          {members.length === 0 && <p className="text-xs text-(--ui-text-tertiary)">Add agents to customize their message appearance.</p>}
        </div>
      </fieldset>

      <footer className="flex justify-end border-t border-(--ui-stroke-tertiary) pt-3">
        <button className="rounded-md px-2.5 py-1.5 text-xs text-(--ui-text-secondary) hover:bg-(--chrome-action-hover) hover:text-foreground" onClick={() => onChange({ ...defaultCanonicalGroupTheme, agentColors: {}, agentStyles: {} })} type="button">Reset room appearance</button>
      </footer>
    </section>}
  </div>
}
