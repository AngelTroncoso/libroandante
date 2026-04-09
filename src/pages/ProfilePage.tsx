import { useProgress } from "@/contexts/ProgressContext";
import { stories } from "@/data/stories";
import { achievements } from "@/data/achievements";
import { BookOpen, Trophy, MapPin, Star } from "lucide-react";

const ProfilePage = () => {
  const { visitedCount, progress } = useProgress();
  const completedCount = progress.filter((p) => p.completed).length;
  const percent = Math.round((visitedCount / stories.length) * 100);

  const unlockedAchievements = achievements.filter((a) => visitedCount >= a.requirement);

  return (
    <div className="safe-bottom min-h-screen px-5 pb-4 pt-12">
      <h1 className="text-xl font-bold text-foreground">
        <span className="text-gradient-gold">Mi</span> Progreso
      </h1>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl bg-card p-4 text-center shadow-card">
          <MapPin className="mx-auto h-5 w-5 text-primary" />
          <p className="mt-2 text-xl font-bold text-foreground">{visitedCount}</p>
          <p className="text-[10px] text-muted-foreground">Visitadas</p>
        </div>
        <div className="rounded-xl bg-card p-4 text-center shadow-card">
          <BookOpen className="mx-auto h-5 w-5 text-accent" />
          <p className="mt-2 text-xl font-bold text-foreground">{completedCount}</p>
          <p className="text-[10px] text-muted-foreground">Completadas</p>
        </div>
        <div className="rounded-xl bg-card p-4 text-center shadow-card">
          <Trophy className="mx-auto h-5 w-5 text-primary" />
          <p className="mt-2 text-xl font-bold text-foreground">{unlockedAchievements.length}</p>
          <p className="text-[10px] text-muted-foreground">Logros</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-6 rounded-xl bg-card p-4 shadow-card">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Progreso total</span>
          <span className="text-sm font-bold text-primary">{percent}%</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-gradient-gold transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {visitedCount} de {stories.length} historias exploradas
        </p>
      </div>

      {/* Achievements */}
      <section className="mt-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
          <Star className="h-4 w-4 text-primary" />
          Logros
        </h2>
        <div className="mt-3 space-y-2">
          {achievements.map((ach) => {
            const unlocked = visitedCount >= ach.requirement;
            return (
              <div
                key={ach.id}
                className={`flex items-center gap-3 rounded-xl p-3 transition-colors ${
                  unlocked ? "bg-primary/10" : "bg-card opacity-50"
                }`}
              >
                <span className="text-2xl">{ach.emoji}</span>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-foreground">{ach.title}</h3>
                  <p className="text-xs text-muted-foreground">{ach.description}</p>
                </div>
                {unlocked && (
                  <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">
                    ✓
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Login hint */}
      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <p className="text-xs text-muted-foreground">
          💡 Inicia sesión para guardar tu progreso en la nube y sincronizarlo entre dispositivos.
        </p>
        <button className="mt-2 rounded-full bg-gradient-gold px-4 py-2 text-xs font-semibold text-primary-foreground shadow-glow">
          Iniciar sesión
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;
