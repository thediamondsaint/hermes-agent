import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import { defaultCanonicalGroupTheme } from './canonical-group-theme'
import { CanonicalGroupThemeControl } from './canonical-group-theme-control'

const members = [
  { member_id: 'agent-a', profile: 'programmer', handle: 'programmer', display_name: 'Programmer' },
  { member_id: 'agent-b', profile: 'reviewer', handle: 'reviewer', display_name: 'Reviewer' }
]

function StatefulThemeControl({ onChange }: { onChange: (theme: typeof defaultCanonicalGroupTheme) => void }) {
  const [appearance, setAppearance] = useState(defaultCanonicalGroupTheme)

  return <CanonicalGroupThemeControl appearance={appearance} members={members} onChange={next => { setAppearance(next); onChange(next) }} />
}

afterEach(cleanup)

it('opens a room appearance panel and applies a dark background preset', () => {
  const changed = vi.fn()
  render(<CanonicalGroupThemeControl appearance={defaultCanonicalGroupTheme} members={members} onChange={changed} />)

  fireEvent.click(screen.getByRole('button', { name: 'Group appearance' }))
  expect(screen.getByRole('dialog', { name: 'Group appearance settings' })).toBeTruthy()
  fireEvent.click(screen.getByRole('radio', { name: 'Ocean' }))

  expect(changed).toHaveBeenCalledWith({ ...defaultCanonicalGroupTheme, background: 'ocean' })
})

it('supports a custom canvas color and per-agent color plus message format', () => {
  const changed = vi.fn()
  render(<StatefulThemeControl onChange={changed} />)
  fireEvent.click(screen.getByRole('button', { name: 'Group appearance' }))
  fireEvent.change(screen.getByLabelText('Custom background color'), { target: { value: '#123456' } })

  expect(changed).toHaveBeenLastCalledWith({
    ...defaultCanonicalGroupTheme, background: 'custom', customBackground: '#123456'
  })
  fireEvent.change(screen.getByRole('combobox', { name: 'Color for Programmer' }), { target: { value: 'rose' } })
  expect(changed).toHaveBeenLastCalledWith({
    ...defaultCanonicalGroupTheme, background: 'custom', customBackground: '#123456', agentColors: { 'agent-a': 'rose' }
  })
  fireEvent.change(screen.getByRole('combobox', { name: 'Message style for Programmer' }), { target: { value: 'bubble' } })
  expect(changed).toHaveBeenLastCalledWith({
    ...defaultCanonicalGroupTheme, background: 'custom', customBackground: '#123456',
    agentColors: { 'agent-a': 'rose' }, agentStyles: { 'agent-a': 'bubble' }
  })
})
