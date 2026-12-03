import { Show, SignInButton } from "@clerk/nextjs";
import { PublicToolList } from "@/components/tools/PublicToolList";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      <section className="max-w-2xl">
        <p className="text-sm font-medium text-brand-700">Neighborhood tool lending</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Borrow what you need. Lend what you don&apos;t.
        </h1>
        <p className="mt-4 text-lg text-stone-600">
          Share drills, ladders, tents and stand mixers with the people on your street instead of each buying one.
          Requests, answers and return reminders are sent for you.
        </p>
        <div className="mt-6">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <Button>Sign in to lend or borrow</Button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <ButtonLink href="/tools">Browse the tools</ButtonLink>
          </Show>
        </div>
      </section>
      <section aria-labelledby="available-heading" className="mt-14">
        <h2 id="available-heading" className="text-lg font-semibold">
          Available right now
        </h2>
        <Show when="signed-out">
          <p className="mb-4 text-sm text-stone-600">Sign in to see who is lending and to ask for dates.</p>
        </Show>
        <Show when="signed-in">
          <p className="mb-4 text-sm text-stone-600">Browse the tools to see who is lending and to ask for dates.</p>
        </Show>
        <PublicToolList />
      </section>
    </main>
  );
}
