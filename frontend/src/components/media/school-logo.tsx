import Image from "next/image";
import { schoolBranding } from "@/config/branding";
import "./school-logo.css";

export function SchoolLogo({ className = "", sizes = "64px" }: { className?: string; sizes?: string }) {
  const { src, width, height, alt } = schoolBranding.logo;
  return <Image src={src} width={width} height={height} alt={alt} className={`school-logo ${className}`} sizes={sizes} />;
}

