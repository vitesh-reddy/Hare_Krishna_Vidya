import * as React from "react"

import { cn } from "../../lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[6rem] w-full rounded-[0.875rem] border border-[#E4DED5] bg-white px-[0.875rem] py-[0.625rem] font-inter text-[0.9375rem] leading-relaxed text-neutral-foreground placeholder:text-[#767171] focus-visible:border-primary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:cursor-not-allowed disabled:bg-[#F6F3EE]",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
