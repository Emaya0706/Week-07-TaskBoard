import {
  Check,
  ChevronDown,
  Ellipsis,
  FolderKanban,
  Megaphone,
  Monitor,
  Paintbrush,
  Pencil,
  Smartphone,
  Trash2,
  Rocket,
} from 'lucide-react'
import { DropdownMenu as Menu } from 'radix-ui'
import { colors } from '@/lib/board'
import { cn } from '@/lib/utils'
import { useBoard } from './BoardContext'

export const icons = {
  Website: Monitor,
  Phone: Smartphone,
  Campaign: Megaphone,
  Design: Paintbrush,
  Launch: Rocket,
  Folder: FolderKanban,
}

export function ProjectIcon({ project, className }) {
  const Icon = Object.hasOwn(icons, project.icon) ? icons[project.icon] : FolderKanban
  const color = colors[project.color]
  return (
    <span
      style={{ color, backgroundColor: color + '17' }}
      className={cn('grid size-11 shrink-0 place-items-center rounded-xl', className)}
    >
      <Icon size={22} />
    </span>
  )
}

export function Select({ children, className, ...props }) {
  return (
    <div className="relative min-w-0">
      <select
        {...props}
        className={cn(
          'h-10 w-full appearance-none truncate rounded-lg border border-input bg-white pr-8 pl-3 text-sm shadow-xs',
          className,
        )}
      >
        {children}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-600"
      />
    </div>
  )
}

export function Popup({ trigger, children }) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild>{trigger}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="popup" sideOffset={5} align="end" collisionPadding={10}>
          {children}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

export function Choice({ children, checked, danger, onSelect }) {
  return (
    <Menu.Item className={cn('menu-item', danger && 'text-destructive')} onSelect={onSelect}>
      {children}
      {checked && <Check className="ml-auto" size={16} />}
    </Menu.Item>
  )
}

export function ItemMenu({ item, type }) {
  const { open } = useBoard()
  return (
    <Popup
      trigger={
        <button className="icon-button" aria-label={'Actions for ' + (item.name || item.title)}>
          <Ellipsis size={19} />
        </button>
      }
    >
      <Choice onSelect={() => open(type, { item })}>
        <Pencil size={15} /> Edit {type}
      </Choice>
      <Choice danger onSelect={() => open('remove-' + type, { item })}>
        <Trash2 size={15} /> Delete {type}
      </Choice>
    </Popup>
  )
}
