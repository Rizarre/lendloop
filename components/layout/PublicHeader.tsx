import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { BrandMark } from "./BrandMark";

export function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
      <BrandMark tone="onDark" />
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className="rounded-full px-4 py-2 text-sm font-semibold text-white outline-white transition-colors hover:bg-white/10"
          >
            Sign in
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </header>
  );
}
