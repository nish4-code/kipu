import {
  Briefcase,
  FileSpreadsheet,
  GraduationCap,
  HandHeart,
  Landmark,
  Layers,
} from "lucide-react";

interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className = "h-5 w-5" }: CategoryIconProps) {
  switch (name) {
    case "Briefcase":
      return <Briefcase className={className} />;
    case "GraduationCap":
      return <GraduationCap className={className} />;
    case "HandHeart":
      return <HandHeart className={className} />;
    case "FileSpreadsheet":
      return <FileSpreadsheet className={className} />;
    case "Landmark":
      return <Landmark className={className} />;
    default:
      return <Layers className={className} />;
  }
}
