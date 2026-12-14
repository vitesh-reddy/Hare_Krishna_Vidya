import * as React from "react"

import { cn } from "../../lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[2.75rem] w-full rounded-[0.875rem] border border-[#E4DED5] bg-white px-[0.875rem] py-[0.5rem] font-inter text-[0.9375rem] text-neutral-foreground file:border-0 file:bg-transparent file:text-[0.875rem] file:font-medium placeholder:text-[#767171] focus-visible:border-primary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:cursor-not-allowed disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f]",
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