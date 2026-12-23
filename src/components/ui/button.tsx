import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive",
  {
    variants: {
      variant: {
        primary: "bg-charcoal text-ivory hover:bg-charcoal/90",
        accent: "bg-olive text-white hover:bg-olive-dark",
        secondary:
          "bg-beige text-charcoal hover:bg-beige/80 border border-border",
        outline:
          "border border-border-strong bg-transparent text-charcoal hover:bg-beige/50",
        ghost: "bg-transparent text-charcoal hover:bg-beige/60",
        danger: "bg-danger text-white hover:bg-danger/90",
        link: "text-olive underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        sm: "h-9 px-3.5 text-xs tracking-wide",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-7 text-sm tracking-wide",
        icon: "h-11 w-11 p-0",
        "icon-sm": "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
