import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-[0.5rem] whitespace-nowrap rounded-full font-inter text-[0.9375rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3954] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1.125rem] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#c24b2e] text-white hover:bg-[#a63f26]",
        destructive:
          "bg-[#b42318] text-white hover:bg-[#912018]",
        outline:
          "border border-[#0b3954]/30 bg-white text-[#0b3954] hover:border-[#0b3954] hover:bg-[#0b3954]/5",
        secondary:
          "bg-[#0b3954] text-white hover:bg-[#083042]",
        ghost:
          "text-[#2c2c2c] hover:bg-[#0b3954]/5 hover:text-[#0b3954]",
        link:
          "text-[#0b3954] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[2.75rem] px-[1.5rem]",
        sm: "h-[2.25rem] px-[1rem] text-[0.875rem]",
        lg: "h-[3.25rem] px-[2rem] text-[1rem]",
        icon: "h-[2.75rem] w-[2.75rem]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }