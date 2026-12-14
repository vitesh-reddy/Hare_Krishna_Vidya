import * as React from "react"

import { cn } from "../../lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[3rem] w-full rounded-[1rem] border border-[#cfcfcf] bg-white px-[1rem] py-[0.5rem] font-inter text-[1rem] text-[#2c2c2c] transition-colors file:border-0 file:bg-transparent file:text-[0.875rem] file:font-medium placeholder:text-[#6b6b6b] hover:border-[#999999] focus-visible:border-[#0b3954] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3954]/25 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }