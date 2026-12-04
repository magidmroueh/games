import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
  return (
    <main className="mx-auto flex max-w-[420px] flex-col gap-4 px-5 py-8 sm:max-w-[560px]">
      <div className="rounded-[28px] border border-[var(--hairline)] bg-[var(--surface)] p-[20px_22px_22px] shadow-[var(--shadow-md)]">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">
          Coming soon
        </p>
        <h1 className="font-display text-[24px] font-semibold text-[var(--ink)]">Quiet Games</h1>
      </div>
    </main>
  );
}
