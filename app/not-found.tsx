import { Button } from '@/components/Button';
import { copy } from '@/content/resume';

export default function NotFound() {
  return (
    <section data-not-found="" className="pad grid gap-6 py-28">
      <p className="label">{copy.notFound.label}</p>
      <h1 className="text-[clamp(44px,6vw,96px)] leading-[0.95] font-extrabold tracking-[-0.045em]">{copy.notFound.title}</h1>
      <p className="text-[19px] text-muted">{copy.notFound.body}</p>
      <div>
        <Button href="/" lead="arrow-left">
          {copy.notFound.back}
        </Button>
      </div>
    </section>
  );
}
