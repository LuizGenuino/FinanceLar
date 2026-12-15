import { currencyFormat } from "@/helpers";
import type { IconProps } from "@tabler/icons-react";
import React from "react";

export type KPICardAnimationType = {
  icon: React.ComponentType<IconProps & React.RefAttributes<SVGSVGElement>>;
  title: string;
  value: number;
  color: string;
};

const KPICardAnimation = ({
  icon: Icon,
  title,
  value,
  color,
}: KPICardAnimationType) => {
  return (
    <figure
      className={`relative h-full w-64 cursor-pointer overflow-hidden rounded-xl border p-4 bg-${color}-100 text-${color}-950`}
    >
      <div className="flex flex-row items-center gap-2">
        <Icon />
        <div className="flex flex-col">
          <figcaption className="text-sm font-medium dark:text-white">
            {title}
          </figcaption>
        </div>
      </div>
      <blockquote className="mt-2 text-sm">{currencyFormat(value)}</blockquote>
    </figure>
  );
};

export default KPICardAnimation;
