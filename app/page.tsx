import { Show, SignInButton } from "@clerk/nextjs";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicToolList } from "@/components/tools/PublicToolList";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BROWSE_ROUTE } from "@/lib/navigation/routes";

const CALL_TO_ACTION_CLASSES = "px-6 py-3 text-base";

const HOW_IT_WORKS = [
  { title: "List what you own", text: "A drill, a ladder, a tent. Add a photo and it is on the board." },
  { title: "A neighbor asks for dates", text: "You approve or decline. Clashing requests are declined for you." },
  { title: "It comes back", text: "LendLoop reminds the borrower when a loan runs over." },
];

export default function HomePage() {
  return (
    <>
      <div className="bg-forest-950 text-white">
        <PublicHeader />
        <main className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-16 lg:pb-24 lg:pt-16">
          <section>
            <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Borrow what you need. Lend what you don&apos;t.
            </h1>
            <p className="mt-6 max-w-[48ch] text-lg text-forest-200">
              Share drills, ladders, tents and stand mixers with the people on your street instead of each buying one.
            </p>
            <div className="mt-9">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <Button variant="inverse" className={CALL_TO_ACTION_CLASSES}>
                    Sign in to lend or borrow
                    <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
                  </Button>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <ButtonLink href={BROWSE_ROUTE} variant="inverse" className={CALL_TO_ACTION_CLASSES}>
                  Browse the tools
                  <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
                </ButtonLink>
              </Show>
            </div>
          </section>
          <section aria-labelledby="available-heading" className="overflow-hidden rounded-2xl bg-surface text-ink">
            <div className="border-b border-line px-5 py-4">
              <h2 id="available-heading" className="text-lg font-semibold">
                Available right now
              </h2>
              <Show when="signed-out">
                <p className="text-sm text-ink-muted">Sign in to see who is lending and to ask for dates.</p>
              </Show>
              <Show when="signed-in">
                <p className="text-sm text-ink-muted">Browse the tools to see who is lending and to ask for dates.</p>
              </Show>
            </div>
            <PublicToolList />
          </section>
        </main>
      </div>
      <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-5 py-14 lg:py-20">
        <h2 id="how-heading" className="text-2xl font-semibold tracking-tight">
          How a loan goes
        </h2>
        <ol className="mt-6 grid gap-8 border-t border-line pt-6 sm:grid-cols-3">
          {HOW_IT_WORKS.map((step) => (
            <li key={step.title}>
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 max-w-[36ch] text-ink-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
