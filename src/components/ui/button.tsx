import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-[transform,background-color,border-color,box-shadow,color] duration-200 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-emerald-600 to-green-700 text-white shadow-md shadow-emerald-900/10 hover:-translate-y-0.5 hover:from-emerald-500 hover:to-green-600 hover:shadow-lg hover:shadow-emerald-900/15 active:translate-y-0",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border border-emerald-300 bg-white text-emerald-900 shadow-sm hover:-translate-y-0.5 hover:border-pink-300 hover:bg-pink-50 active:translate-y-0",
        secondary:
          "border border-emerald-200 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:border-pink-300 hover:bg-pink-50 active:translate-y-0",
        ghost:
          "text-slate-700 hover:bg-pink-50 hover:text-slate-900",
        link: "text-pink-800 underline-offset-4 hover:text-pink-700 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2.5 has-[>svg]:px-4",
        sm: "h-9 gap-1.5 px-4 has-[>svg]:px-3",
        lg: "h-12 px-8 text-base has-[>svg]:px-6",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }), "rounded-full")}
      {...props}
    />
  )
}

export { Button, buttonVariants }
