import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
};

const variantClass: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default:
    "bg-primary text-primary-foreground shadow-[0_1px_0_0_hsl(0_0%_100%/0.12),0_12px_40px_-16px_hsl(var(--primary)/0.45)] hover:bg-primary/93 hover:shadow-[0_1px_0_0_hsl(0_0%_100%/0.14),0_14px_44px_-14px_hsl(var(--primary)/0.5)] active:brightness-[0.97]",
  secondary:
    "border border-white/[0.06] bg-secondary text-secondary-foreground shadow-[0_8px_32px_-20px_hsl(0_0%_0%/0.7)] hover:bg-[hsl(0_0%_13%)] hover:border-white/[0.09]",
  destructive: "bg-destructive text-destructive-foreground shadow-md shadow-black/40 hover:bg-destructive/92",
  outline:
    "border border-white/[0.1] bg-transparent text-foreground shadow-[0_0_0_1px_hsl(0_0%_0%/0.4),inset_0_1px_0_0_hsl(0_0%_100%/0.04)] hover:bg-white/[0.05] hover:border-white/[0.14]",
  ghost: "text-foreground/90 hover:bg-white/[0.06] hover:text-foreground",
  link: "text-primary underline-offset-4 hover:underline",
};

const sizeClass: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-9 px-4 py-2",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-10 rounded-md px-8",
  icon: "h-9 w-9",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", type = "button", ...props }, ref) => (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Button.displayName = "Button";
