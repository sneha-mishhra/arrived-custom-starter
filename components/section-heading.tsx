import { Markdown } from "./markdown";

type SectionHeadingProps = {
  title: string;
  description?: string | null;
};

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="text-left">
      <h2 className="ed-display text-5xl sm:text-6xl lg:text-7xl">{title}</h2>
      {description ? (
        <div className="mt-4 max-w-2xl text-base opacity-80 md:text-lg">
          <Markdown>{description}</Markdown>
        </div>
      ) : null}
    </div>
  );
}
