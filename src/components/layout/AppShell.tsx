import { Clock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppShellProps {
  userName: string;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({ userName, onLogout, children }: AppShellProps) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Clock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none">NotionTime</h1>
              <p className="text-sm text-muted-foreground">
                {greeting}, <span className="text-foreground font-medium">{userName}</span>
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Déconnexion
          </Button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
