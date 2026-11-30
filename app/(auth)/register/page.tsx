import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { RegisterForm } from "./register-form";

export const metadata = { title: "Créer mon restaurant" };

export default async function RegisterPage() {
  if (await getSessionUser()) redirect("/dashboard");

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Lancez votre restaurant.</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Quelques secondes suffisent pour créer votre espace de gestion complet.
      </p>
      <div className="mt-8">
        <RegisterForm />
      </div>
      <p className="mt-8 text-center text-sm text-ink-muted">
        Déjà inscrit ?{" "}
        <Link href="/login" className="font-semibold text-accent hover:text-accent-light">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
