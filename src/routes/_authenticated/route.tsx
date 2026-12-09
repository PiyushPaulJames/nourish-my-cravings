import { createFileRoute, Link, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { BookOpen, Leaf, Sparkles, UserRound } from "lucide-react";
import { lovable } from "@/integrations/lovable-client";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ context }) => {
    if (!context.session) throw redirect({ to: "/", search: {} });
  },
  component: Layout,
});

function Layout() {
  const { data: session } = lovable.auth.useSession();
  const router = useRouter();
  const user = session?.user;
  const label = user?.name || user?.email || "Account";

  const tab = "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium text-muted-foreground sm:flex-row sm:flex-none sm:gap-2 sm:px-3 sm:text-sm";
  const active = { className: "text-primary" };

  return (
    <div className="min-h-screen pb-24 sm:pb-0">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto grid max-w-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
          <Link to="/generate" className="flex items-center gap-2 text-primary">
            <Leaf className="size-6" /><span className="font-display text-xl font-bold">Nourish</span>
          </Link>
          <div className="flex items-center gap-2">
            <nav className="hidden sm:flex">
              <Link to="/generate" className={tab} activeProps={active}>Generate</Link>
              <Link to="/recipes" className={tab} activeProps={active}>My Recipes</Link>
              <Link to="/profile" className={tab} activeProps={active}>Profile</Link>
            </nav>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="Account menu" className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-secondary">
                {user?.image ? <img src={user.image} alt="" className="size-full object-cover" /> : <UserRound className="size-5" />}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel className="max-w-56 truncate">{label}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => { const { error } = lovable.auth.openAccount({ locale: "en" }); if (error) toast.error("Couldn't open account settings."); }}>
                  Manage account
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void lovable.auth.signOut({ callbackURL: "/" }).then((r) => { if (r.error) toast.error("Couldn't sign out."); else void router.invalidate(); })}>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-5 py-6">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-card sm:hidden">
        <Link to="/generate" className={tab} activeProps={active}><Sparkles className="size-5" />Generate</Link>
        <Link to="/recipes" className={tab} activeProps={active}><BookOpen className="size-5" />My Recipes</Link>
        <Link to="/profile" className={tab} activeProps={active}><UserRound className="size-5" />Profile</Link>
      </nav>
    </div>
  );
}
