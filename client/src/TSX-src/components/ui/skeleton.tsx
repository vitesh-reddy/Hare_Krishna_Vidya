import * as React from "react"

import { cn } from "../../lib/utils"

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    aria-hidden="true"
    className={cn("animate-pulse rounded-[0.75rem] bg-[#dfe5ec] motion-reduce:animate-none", className)}
    {...props}
  />
)

export { Skeleton }
