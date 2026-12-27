import { Check } from 'lucide-react'
import { useBoard } from './BoardContext'

export const themes = {
  pine: 'Pine & honey',
  ink: 'Ink & sky',
  clay: 'Clay & peach',
}

export default function ThemePicker() {
  const { theme = 'pine', change } = useBoard()
  return (
    <div role="group" aria-label="Workspace colours" className="theme-options">
      {Object.entries(themes).map(([key, name]) => (
        <button
          type="button"
          key={key}
          data-theme={key}
          aria-pressed={theme === key}
          onClick={() => change({ type: 'theme', theme: key })}
        >
          <span className="colour-sample" aria-hidden="true">
            <i />
            <i />
          </span>
          {name}
          {theme === key && <Check size={18} className="ml-auto" />}
        </button>
      ))}
    </div>
  )
}
