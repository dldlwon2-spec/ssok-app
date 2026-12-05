import { PixelStar } from "@/components/common/RetroDecor";

interface SectionCardProps {
  title: string;
  badge?: string;
  description?: string;
  children: React.ReactNode;
}

export function SectionCard({ title, badge, description, children }: SectionCardProps) {
  return (
    <section className="ink-card mt-5 p-3 @sm:p-4 @md:p-5">
      <div className="win-titlebar">
        <PixelStar className="size-3.5 text-accent" />
        <h2 className="flex-1 text-sm font-bold @sm:text-base">{title}</h2>
        {badge && (
          <span className="check-pattern border border-white/50 px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
            {badge}
          </span>
        )}
      </div>
      {description && <p className="mb-4 text-sm text-muted-foreground">{description}</p>}
      {children}
    </section>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="ink-chip px-4 py-3 text-sm text-muted-foreground">{children}</p>;
}
