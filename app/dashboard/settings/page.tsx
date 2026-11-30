import { Building2, Link2, UserRound, ShieldCheck, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ROLES } from "@/lib/constants";
import { Avatar, Card, CardBody, PageHeader } from "@/components/ui";
import { ProfileForm } from "@/components/settings/profile-form";

export const metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const user = await requireUser();
  const role = ROLES[user.role as keyof typeof ROLES] ?? ROLES.WAITER;

  return (
    <div>
      <PageHeader
        title="Paramètres"
        description="Informations de votre établissement et détails du compte."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-3 border-b border-line px-5 py-4">
            <div className="rounded-xl bg-accent/10 p-2 text-accent"><Building2 size={18} /></div>
            <div>
              <h3 className="section-title">Profil de l'établissement</h3>
              <p className="text-xs text-ink-subtle">Ces informations apparaissent sur votre site public.</p>
            </div>
          </div>
          <CardBody>
            <ProfileForm
              initial={{
                name: user.restaurant.name,
                email: user.restaurant.email ?? "",
                phone: user.restaurant.phone ?? "",
                address: user.restaurant.address ?? "",
                description: user.restaurant.description ?? "",
              }}
            />
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <div className="rounded-xl bg-info/10 p-2 text-info"><UserRound size={18} /></div>
              <h3 className="section-title">Votre compte</h3>
            </div>
            <CardBody className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} color={user.avatarColor} size={48} />
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-ink-subtle">{user.email}</p>
                </div>
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-muted">Rôle</span>
                <span className="text-sm font-medium" style={{ color: role.color }}>{role.label}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-muted">Statut</span>
                <span className="badge bg-success/10 text-success">{user.active ? "Actif" : "Inactif"}</span>
              </div>
            </CardBody>
          </Card>

          <Card>
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <div className="rounded-xl bg-success/10 p-2 text-success"><Link2 size={18} /></div>
              <h3 className="section-title">Votre espace</h3>
            </div>
            <CardBody className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Identifiant</span>
                <span className="font-mono text-xs text-accent">/{user.restaurant.slug}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Site public</span>
                <span className={`badge ${user.restaurant.published ? "bg-success/10 text-success" : "bg-soft text-ink-muted"}`}>
                  {user.restaurant.published ? "En ligne" : "Hors ligne"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Créé le</span>
                <span className="text-xs">{new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(user.restaurant.createdAt)}</span>
              </div>
              <a href={`/m/${user.restaurant.slug}`} target="_blank" className="btn-ghost mt-2 w-full !text-xs">
                <ExternalLink size={14} /> Ouvrir le site public
              </a>
            </CardBody>
          </Card>

          <Card className="border-accent/20 bg-accent/[0.04] p-5">
            <div className="flex gap-3">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold text-accent">Vos données sont isolées</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  Chaque restaurant dispose de son propre espace. Vos commandes, cartes et équipes ne sont jamais partagées.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
