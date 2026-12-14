'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const options = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'system', label: 'System', Icon: Monitor },
]

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )

  return (
    <div className="theme-switch" role="group" aria-label="Color theme">
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-label={`${label} theme`}
          aria-pressed={mounted && theme === id}
          title={`${label} theme`}
          onClick={() => setTheme(id)}
        >
          <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
