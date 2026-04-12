import Link from "next/link";

const SYS_VER = "1.0.2";

const intelNav = [
  { href: "/archive", label: "[ 01_ARCHIVE ]", hint: "档案库" },
  { href: "/system", label: "[ 02_SYSTEM ]", hint: "系统" },
  { href: "/support", label: "[ 03_SUPPORT ]", hint: "支持" },
] as const;

function IconInstagram({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function IconX({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function IconGithub({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

const social = [
  { href: "https://instagram.com", label: "Instagram", Icon: IconInstagram },
  { href: "https://x.com", label: "X", Icon: IconX },
  { href: "https://github.com", label: "GitHub", Icon: IconGithub },
] as const;

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto border-t border-zinc-800/60 bg-black/50 text-zinc-400 backdrop-blur-md">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/45 to-transparent shadow-[0_0_14px_rgba(34,211,238,0.22)]"
        aria-hidden
      />

      <div className="mx-auto max-w-7xl space-y-3 px-4 py-3 sm:space-y-4 sm:px-8">
        <nav
          className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 sm:text-[11px] sm:tracking-[0.28em]"
          aria-label="Site sections"
        >
          {intelNav.map(({ href, label, hint }) => (
            <Link
              key={href}
              href={href}
              className="touch-manipulation text-zinc-500 transition-colors hover:text-cyan-400/90 active:opacity-80"
              title={hint}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="font-mono text-xs leading-relaxed tracking-wide text-zinc-500">
            <span className="text-zinc-400">© {year}</span>
            <span className="mx-2 text-zinc-700">|</span>
            <span>Nomad Flight Lab</span>
            <span className="mx-2 text-zinc-700">|</span>
            <span className="tabular-nums text-cyan-500/80">SYS_VER: {SYS_VER}</span>
          </div>

          <nav
            className="flex items-center gap-1 self-start sm:self-auto"
            aria-label="Social links"
          >
            {social.map(({ href, label, Icon }) => (
              <Link
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 touch-manipulation items-center justify-center rounded border border-transparent text-zinc-500 transition-colors hover:border-zinc-700/80 hover:text-cyan-400/90 active:scale-95"
                aria-label={label}
              >
                <Icon className="h-4 w-4" />
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
