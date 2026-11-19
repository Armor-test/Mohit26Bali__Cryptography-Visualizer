"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const MotionSlot = motion.create(Slot);

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-foreground text-background hover:bg-foreground/90 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]",
        gradient:
          "text-white bg-[linear-gradient(90deg,var(--accent-blue),var(--accent-purple),var(--accent-cyan))] shadow-[0_0_24px_-6px_rgba(79,124,255,0.6)]",
        outline:
          "border border-border bg-transparent text-foreground hover:bg-card hover:border-border-hover",
        ghost: "bg-transparent text-muted hover:text-foreground hover:bg-card",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[13px]",
        lg: "h-13 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, children, ...props }, ref) => {
    const isGradient = variant === "gradient";

    const motionProps = {
      whileHover: isGradient
        ? { y: -2, scale: 1.015, backgroundPosition: "100% 50%", boxShadow: "0 0 32px -4px rgba(165,107,255,0.75)" }
        : { y: -2, scale: 1.015 },
      whileTap: { y: 0, scale: 0.98 },
      transition: { type: "spring" as const, stiffness: 420, damping: 28 },
      style: isGradient ? { backgroundSize: "200% 100%", backgroundPosition: "0% 50%" } : undefined,
    };

    if (asChild) {
      return (
        <MotionSlot
          className={cn(buttonVariants({ variant, size, className }))}
          ref={ref}
          {...motionProps}
          {...(props as React.ComponentProps<typeof MotionSlot>)}
        >
          {children}
        </MotionSlot>
      );
    }
    return (
      <motion.button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...motionProps}
        {...(props as React.ComponentProps<typeof motion.button>)}
      >
        {children}
      </motion.button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
