import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Clock, Key, Database } from "lucide-react";
import { toast } from "sonner";
import { fetchCurrentUser } from "@/lib/notion";

interface TokenSetupProps {
  onConfirm: (token: string, databaseId: string) => void;
  envDatabaseId: string | undefined;
}

export function TokenSetup({ onConfirm, envDatabaseId }: TokenSetupProps) {
  const [token, setToken] = useState("");
  const [databaseId, setDatabaseId] = useState("");
  const [loading, setLoading] = useState(false);

  const needsDatabaseId = !envDatabaseId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedToken = token.trim();
    const finalDbId = (needsDatabaseId ? databaseId.trim() : envDatabaseId) ?? "";

    if (!trimmedToken) {
      toast.error("Le token Notion est requis.");
      return;
    }
    if (!finalDbId) {
      toast.error("L'ID de la database Notion est requis.");
      return;
    }

    setLoading(true);
    try {
      await fetchCurrentUser(trimmedToken);
      onConfirm(trimmedToken, finalDbId);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Token Notion invalide. Vérifiez votre intégration."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-3">
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl">NotionTime</CardTitle>
          <CardDescription>
            Connectez votre espace Notion pour analyser vos tâches quotidiennes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <Key className="h-4 w-4" />
                Token d'intégration Notion
              </label>
              <Input
                type="password"
                placeholder="secret_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
              />
              <p className="text-xs text-muted-foreground">
                Créez une intégration sur{" "}
                <span className="text-primary">notion.so/my-integrations</span> et
                partagez votre database avec elle.
              </p>
            </div>

            {needsDatabaseId && (
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  ID de la database Notion
                </label>
                <Input
                  placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={databaseId}
                  onChange={(e) => setDatabaseId(e.target.value)}
                  autoComplete="off"
                />
                <p className="text-xs text-muted-foreground">
                  Visible dans l'URL de votre database Notion (32 caractères après le dernier /).
                </p>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Vérification..." : "Connexion"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
