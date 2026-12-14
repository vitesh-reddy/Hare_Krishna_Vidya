import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../../lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-[0.5rem] whitespace-nowrap rounded-full font-inter text-[0.875rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[1rem] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary-background text-white hover:bg-primary-light",
        destructive:
          "bg-[#B42318] text-white hover:bg-[#912018]",
        danger:
          "border border-[#F2D3CB] bg-white text-[#B42318] hover:bg-[#FEF3F2]",
        outline:
          "border border-[#E4DED5] bg-white text-primary-background hover:bg-cream",
        secondary:
          "bg-secondary-deep text-white hover:brightness-90",
        ghost:
          "text-primary-background hover:bg-cream",
        link:
          "text-primary-background underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[2.5rem] px-[1.25rem]",
        sm: "h-[2.25rem] px-[0.875rem] text-[0.8125rem]",
        lg: "h-[3rem] px-[1.75rem] text-[0.9375rem]",
        icon: "h-[2.25rem] w-[2.25rem]",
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