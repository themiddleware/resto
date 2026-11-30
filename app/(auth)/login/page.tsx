import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/dashboard");

  return (
    <div>
      <div className="mb-8 lg:hidden">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-onaccent font-bold">
          R
        </div>
      </div>
      <h1 className="text-3xl font-bold tracking-tight">Bon retour </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Connectez-vous pour accéder à votre espace de gestion.
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>

      <p className="mt-8 text-center text-sm text-ink-muted">
        Vous n'avez pas encore de compte ?{" "}
        <Link href="/register" className="font-semibold text-accent hover:text-accent-light">
          Créer mon restaurant
        </Link>
      </p>
    </div>
  );
}
