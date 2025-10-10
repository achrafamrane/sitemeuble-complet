import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-base font-semibold ring-offset-background transition-all duration-300 transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white shadow-md shadow-amber-300/40 hover:from-yellow-500 hover:to-amber-600 hover:shadow-lg hover:shadow-amber-400/50 hover:scale-[1.03]",
        destructive:
          "bg-red-500 text-white shadow-md shadow-red-300/40 hover:bg-red-600 hover:shadow-lg hover:shadow-red-400/50 hover:scale-[1.03]",
        outline:
          "bg-white border border-yellow-400 text-yellow-600 shadow-md shadow-amber-200/40 hover:bg-yellow-50 hover:shadow-lg hover:shadow-amber-300/50 hover:scale-[1.03]",
        secondary:
          "bg-white border border-gray-200 text-gray-900 shadow-md shadow-gray-200/40 hover:bg-gray-50 hover:shadow-lg hover:shadow-gray-300/50 hover:scale-[1.03]",
        ghost: "text-gray-700 hover:bg-yellow-50 hover:text-yellow-600",
        link: "text-yellow-600 underline-offset-4 hover:underline hover:text-yellow-700",
        order: "bg-white border border-red-500 text-red-500 shadow-md shadow-red-200/40 hover:bg-red-50 hover:border-red-600 hover:text-red-600 hover:shadow-lg hover:shadow-red-300/50 hover:scale-[1.03]",
        disabled: "bg-gray-200 text-gray-400 cursor-not-allowed opacity-60 hover:scale-100 hover:shadow-md",
      },
      size: {
        default: "py-3 px-4",
        sm: "py-2 px-3 text-sm",
        lg: "py-4 px-6 text-lg",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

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
