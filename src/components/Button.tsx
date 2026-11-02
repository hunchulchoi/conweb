import type { ButtonHTMLAttributes } from "react";
export function Button({ className = "", size = "default", variant = "primary", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { size?: "default" | "small"; variant?: "primary" | "light" }) {
  return <button type={type} className={`button ${size === "small" ? "button--small" : ""} ${variant === "light" ? "button--light" : ""} ${className}`} {...props} />;
}
