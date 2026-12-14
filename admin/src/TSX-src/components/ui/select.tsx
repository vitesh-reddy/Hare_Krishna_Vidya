import * as React from "react"
import { Check, ChevronDown } from "lucide-react"

import { cn } from "../../lib/utils"

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
  id: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  label?: string
  labelledBy?: string
  className?: string
  disabled?: boolean
}

const LIST_HEIGHT = 280

const Select = ({ id, value, options, onChange, label, labelledBy, className, disabled }: SelectProps) => {
  const [open, setOpen] = React.useState(false)
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [openUpward, setOpenUpward] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listRef = React.useRef<HTMLUListElement>(null)

  const listId = `${id}-listbox`
  const labelId = labelledBy || `${id}-label`
  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = options[selectedIndex]

  const openList = (index: number) => {
    const rect = triggerRef.current?.getBoundingClientRect()
    const spaceBelow = rect ? window.innerHeight - rect.bottom : LIST_HEIGHT
    setOpenUpward(!!rect && spaceBelow < LIST_HEIGHT && rect.top > spaceBelow)
    setActiveIndex(Math.max(index, 0))
    setOpen(true)
  }

  const closeList = (refocus = true) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  const choose = (index: number) => {
    const option = options[index]
    if (option && option.value !== value) onChange(option.value)
    closeList()
  }

  React.useEffect(() => {
    if (!open) return
    listRef.current?.focus({ preventScroll: true })
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open])

  React.useEffect(() => {
    const list = listRef.current
    const option = list?.querySelector<HTMLLIElement>(`[data-index="${activeIndex}"]`)
    if (!open || !list || !option) return
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
  }, [open, activeIndex])

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
      event.preventDefault()
      openList(event.key === "ArrowUp" ? Math.max(selectedIndex - 1, 0) : selectedIndex)
    }
  }

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault()
        setActiveIndex((index) => Math.min(index + 1, options.length - 1))
        break
      case "ArrowUp":
        event.preventDefault()
        setActiveIndex((index) => Math.max(index - 1, 0))
        break
      case "Home":
        event.preventDefault()
        setActiveIndex(0)
        break
      case "End":
        event.preventDefault()
        setActiveIndex(options.length - 1)
        break
      case "Enter":
      case " ":
        event.preventDefault()
        choose(activeIndex)
        break
      case "Escape":
        event.preventDefault()
        closeList()
        break
      case "Tab":
        setOpen(false)
        break
      default:
        if (event.key.length === 1) {
          const match = options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()))
          if (match >= 0) setActiveIndex(match)
        }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      {label && !labelledBy && <span id={labelId} className="sr-only">{label}</span>}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-labelledby={`${labelId} ${id}`}
        onClick={() => (open ? closeList() : openList(selectedIndex))}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          "flex h-[2.75rem] w-full items-center justify-between gap-[0.5rem] rounded-[0.875rem] border border-[#E4DED5] bg-white px-[0.875rem] text-left font-inter text-[0.9375rem] text-neutral-foreground transition-colors hover:border-[#D3CBBF] focus-visible:border-primary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:cursor-not-allowed disabled:opacity-60",
          className
        )}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown aria-hidden="true" className={cn("h-[1rem] w-[1rem] shrink-0 opacity-70 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={`${id}-option-${activeIndex}`}
          onKeyDown={handleListKeyDown}
          className={cn(
            "absolute left-0 z-40 max-h-[17.5rem] w-max min-w-full max-w-[18rem] overflow-y-auto rounded-[16px] bg-white p-[0.375rem] font-inter shadow-[0_16px_40px_rgba(0,27,44,0.16)] ring-1 ring-[#F1ECE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background",
            openUpward ? "bottom-full mb-[0.375rem]" : "top-full mt-[0.375rem]"
          )}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value
            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                data-index={index}
                onPointerMove={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-[0.75rem] rounded-[10px] px-[0.75rem] py-[0.5625rem] text-[0.875rem] text-neutral-foreground",
                  index === activeIndex && "bg-cream text-primary-background ring-2 ring-inset ring-primary-background/60",
                  isSelected && "font-semibold"
                )}
              >
                <span>{option.label}</span>
                {isSelected && <Check aria-hidden="true" className="h-[1rem] w-[1rem] shrink-0 text-secondary-deep" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export { Select }
