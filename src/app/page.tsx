import { PixelFolder, PixelHeart, PixelStar } from "@/components/common/RetroDecor";
import { SentenceInput } from "@/components/home/SentenceInput";

export default function HomePage() {
  return (
    <section className="flex flex-col">
      <div className="mt-8 mb-8 flex items-start justify-between gap-3 @md:mt-10 @md:mb-10">
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
            <PixelFolder className="size-3.5" />
            복잡한 영어도
          </p>
          <h1 className="text-3xl leading-snug font-bold tracking-tight text-foreground @sm:text-4xl">
            구조부터
            <br />
            차근차근.
          </h1>
        </div>
        <div className="mt-1 flex flex-col items-end gap-2 text-primary" aria-hidden>
          <PixelStar className="size-4 animate-blink" />
          <PixelHeart className="size-3.5 text-destructive" />
        </div>
      </div>
      <SentenceInput />
    </section>
  );
}
