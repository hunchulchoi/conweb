import type { ButtonHTMLAttributes } from "react";
export function Button({ className = "", size = "default", variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { size?: "default" | "small"; variant?: "primary" | "light" }) {
  return <button className={`button ${size === "small" ? "button--small" : ""} ${variant === "light" ? "button--light" : ""} ${className}`} {...props} />;
}
