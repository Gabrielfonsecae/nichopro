"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AccountSettings } from "@/components/dashboard/account-settings";
import { AccessGate } from "@/components/dashboard/access-gate";
import { AdminUsers } from "@/components/dashboard/admin-users";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { FeedCollections } from "@/components/dashboard/feed-collections";
import { HomeOverview } from "@/components/dashboard/home-overview";
import { NicheExplorer } from "@/components/dashboard/niche-explorer";
import { PromptLibrary } from "@/components/dashboard/prompt-library";
import { VideoLibrary } from "@/components/dashboard/video-library";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { getSupabaseClient } from "@/lib/supabase/client";
import type {
  DashboardSection,
  FeedCollection,
  FeedCollectionInput,
  FeedCollectionPrompt,
  Niche,
  NicheInput,
  Profile,
  Prompt,
  PromptInput,
  Subniche,
  SubnicheInput,
  UserRole,
} from "@/lib/dashboard/types";
import { toAuthUser } from "@/lib/auth-user";
import { useAuthStore } from "@/store/auth-store";

const favoritesMigrationError =
  "Não foi possível carregar os favoritos. Aplique a migration 202611230002_dashboard_features.sql no Supabase e tente novamente.";

export function DashboardScreen() {
  const router = useRouter();
  const setAuthUser = useAuthStore((state) => state.setUser);
  const [supabase] = useState(() => getSupabaseClient());
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accessExpired, setAccessExpired] = useState(false);
  const [niches, setNiches] = useState<Niche[]>([]);
  const [subniches, setSubniches] = useState<Subniche[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoritesError, setFavoritesError] = useState("");
  const [feedCollections, setFeedCollections] = useState<FeedCollection[]>([]);
  const [feedCollectionPrompts, setFeedCollectionPrompts] = useState<
    FeedCollectionPrompt[]
  >([]);
  const [feedMigrationMissing, setFeedMigrationMissing] = useState(false);
  const [section, setSection] = useState<DashboardSection>("home");
  const [selectedSubnicheId, setSelectedSubnicheId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [promptToDelete, setPromptToDelete] = useState<Prompt | null>(null);
  const [isDeletingPrompt, setIsDeletingPrompt] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!supabase) {
      setError("Configure o acesso ao Supabase para abrir o dashboard.");
      setLoading(false);
      return;
    }

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();
    if (sessionError) {
      // Se a sessão expirou ou é inválida, redireciona para login automaticamente
      // em vez de mostrar erro e exigir retry manual
      router.replace("/");
      setAuthUser(null);
      return;
    }
    if (!session?.user) {
      router.replace("/");
      return;
    }

    setAuthUser(toAuthUser(session.user));
    // access_until vem da migração do webhook da Kiwify; se ela ainda não
    // foi aplicada, lê o perfil sem a coluna em vez de travar o login.
    let { data: currentProfile, error: profileError } = await supabase
      .from("profiles")
      .select(
        "id, full_name, role, access_status, payment_status, access_until, created_at",
      )
      .eq("id", session.user.id)
      .maybeSingle();
    if (profileError) {
      ({ data: currentProfile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role, access_status, payment_status, created_at")
        .eq("id", session.user.id)
        .maybeSingle());
    }

    if (profileError || !currentProfile) {
      setError(
        profileError
          ? "Não foi possível ler o perfil no Supabase. Execute a migração do dashboard no SQL Editor e tente novamente."
          : "Seu login está confirmado, mas ainda não existe um perfil no banco. Execute a migração do dashboard no SQL Editor e tente novamente.",
      );
      setLoading(false);
      return;
    }

    setProfile(currentProfile as Profile);
    const accessExpired =
      "access_until" in currentProfile &&
      currentProfile.access_until !== null &&
      new Date(currentProfile.access_until).getTime() <= Date.now();
    setAccessExpired(accessExpired);
    if (
      currentProfile.role !== "admin" &&
      (currentProfile.access_status !== "approved" ||
        currentProfile.payment_status !== "paid" ||
        accessExpired)
    ) {
      setNiches([]);
      setSubniches([]);
      setPrompts([]);
      setFavorites([]);
      setFavoritesError("");
      setFeedCollections([]);
      setFeedCollectionPrompts([]);
      setFeedMigrationMissing(false);
      setLoading(false);
      return;
    }

    const fetchAllPrompts = async () => {
      const rows: Prompt[] = [];
      const pageSize = 1000;
      for (let offset = 0; ; offset += pageSize) {
        const { data, error: promptQueryError } = await supabase
          .from("prompts")
          .select("*")
          .order("created_at", { ascending: false })
          .range(offset, offset + pageSize - 1);
        if (promptQueryError) return { data: rows, error: promptQueryError };
        rows.push(...((data ?? []) as Prompt[]));
        if (!data || data.length < pageSize) return { data: rows, error: null };
      }
    };

    const [
      { data: nicheData, error: nicheError },
      { data: subnicheData, error: subnicheError },
      { data: promptData, error: promptError },
      { data: favoriteData, error: favoriteError },
      { data: feedCollectionData, error: feedCollectionError },
      { data: feedCollectionPromptData, error: feedCollectionPromptError },
    ] = await Promise.all([
      supabase.from("niches").select("*").order("sort_order"),
      supabase.from("subniches").select("*").order("sort_order"),
      fetchAllPrompts(),
      supabase
        .from("prompt_favorites")
        .select("prompt_id")
        .eq("user_id", session.user.id),
      supabase
        .from("feed_collections")
        .select("*")
        .order("sort_order")
        .order("created_at"),
      supabase
        .from("feed_collection_prompts")
        .select("*")
        .order("sort_order"),
    ]);

    const dataError = nicheError ?? subnicheError ?? promptError;
    if (dataError) {
      setError(
        "Não foi possível carregar a biblioteca. Confirme se a migração do dashboard foi aplicada no Supabase.",
      );
      setLoading(false);
      return;
    }

    setNiches((nicheData ?? []) as Niche[]);
    setSubniches((subnicheData ?? []) as Subniche[]);
    setPrompts((promptData ?? []) as Prompt[]);
    if (favoriteError) {
      setFavorites([]);
      setFavoritesError(favoritesMigrationError);
    } else {
      setFavorites((favoriteData ?? []).map((item) => item.prompt_id));
      setFavoritesError("");
    }
    // Coleções de Feed: se a migration ainda não foi aplicada, o dashboard
    // abre normalmente e só a seção Feed mostra o aviso.
    if (feedCollectionError || feedCollectionPromptError) {
      setFeedCollections([]);
      setFeedCollectionPrompts([]);
      setFeedMigrationMissing(true);
    } else {
      setFeedCollections((feedCollectionData ?? []) as FeedCollection[]);
      setFeedCollectionPrompts(
        (feedCollectionPromptData ?? []) as FeedCollectionPrompt[],
      );
      setFeedMigrationMissing(false);
    }
    setLoading(false);
  }, [router, setAuthUser, supabase]);

  useEffect(() => {
    void Promise.resolve()
      .then(loadDashboard)
      .catch(() => {
        setError("Não foi possível carregar o dashboard. Tente novamente.");
        setLoading(false);
      });
  }, [loadDashboard]);

  const getAccessToken = useCallback(async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }, [supabase]);

  async function savePrompt(input: PromptInput, id?: string) {
    if (!supabase || profile?.role !== "admin") {
      throw new Error("Somente administradores podem publicar prompts.");
    }

    const query = id
      ? supabase.from("prompts").update(input).eq("id", id)
      : supabase.from("prompts").insert({ ...input, created_by: profile.id });
    const { data, error: saveError } = await query.select("id").maybeSingle();
    if (saveError || !data) {
      throw new Error(saveError?.message ?? "O card não foi salvo.");
    }
    await loadDashboard();
  }

  async function saveNiche(id: string, input: NicheInput) {
    if (!supabase || profile?.role !== "admin") {
      throw new Error("Somente administradores podem editar os nichos.");
    }
    const { data, error: saveError } = await supabase
      .from("niches")
      .update(input)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (saveError || !data) {
      throw new Error(saveError?.message ?? "O nicho não foi encontrado.");
    }
    setNiches((current) =>
      current.map((niche) => (niche.id === id ? { ...niche, ...input } : niche)),
    );
  }

  async function saveSubniche(id: string, input: SubnicheInput) {
    if (!supabase || profile?.role !== "admin") {
      throw new Error("Somente administradores podem editar os subnichos.");
    }
    const { data, error: saveError } = await supabase
      .from("subniches")
      .update(input)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (saveError || !data) {
      throw new Error(saveError?.message ?? "O subnicho não foi encontrado.");
    }
    setSubniches((current) =>
      current.map((subniche) =>
        subniche.id === id ? { ...subniche, ...input } : subniche,
      ),
    );
  }

  async function saveFeedCollection(
    input: FeedCollectionInput,
    id?: string,
  ): Promise<string> {
    if (!supabase || profile?.role !== "admin") {
      throw new Error("Somente administradores podem gerenciar coleções.");
    }
    const query = id
      ? supabase.from("feed_collections").update(input).eq("id", id)
      : supabase.from("feed_collections").insert({
          ...input,
          sort_order: feedCollections.length,
          created_by: profile.id,
        });
    const { data, error: saveError } = await query.select("*").maybeSingle();
    if (saveError || !data) {
      throw new Error(
        saveError?.message ??
          "A coleção não foi salva. Confirme se a migration 202612170001_feed_collections.sql foi aplicada.",
      );
    }
    const saved = data as FeedCollection;
    setFeedCollections((current) =>
      id
        ? current.map((collection) =>
            collection.id === id ? saved : collection,
          )
        : [...current, saved],
    );
    setFeedMigrationMissing(false);
    return saved.id;
  }

  async function deleteFeedCollection(
    collection: FeedCollection,
  ): Promise<boolean> {
    if (!supabase || profile?.role !== "admin") return false;
    if (
      !window.confirm(
        `Excluir a coleção “${collection.name}”? Os prompts continuam na biblioteca.`,
      )
    ) {
      return false;
    }
    const { data, error: deleteError } = await supabase
      .from("feed_collections")
      .delete()
      .eq("id", collection.id)
      .select("id")
      .maybeSingle();
    if (deleteError || !data) {
      setError("Não foi possível excluir a coleção. Tente novamente.");
      return false;
    }
    setFeedCollections((current) =>
      current.filter((item) => item.id !== collection.id),
    );
    setFeedCollectionPrompts((current) =>
      current.filter((item) => item.collection_id !== collection.id),
    );
    return true;
  }

  async function saveFeedCollectionPrompts(
    collectionId: string,
    promptIds: string[],
  ) {
    if (!supabase || profile?.role !== "admin") {
      throw new Error("Somente administradores podem gerenciar coleções.");
    }
    if (promptIds.length > 0) {
      const { error: upsertError } = await supabase
        .from("feed_collection_prompts")
        .upsert(
          promptIds.map((promptId, index) => ({
            collection_id: collectionId,
            prompt_id: promptId,
            sort_order: index,
          })),
          { onConflict: "collection_id,prompt_id" },
        );
      if (upsertError) throw new Error(upsertError.message);
    }
    let deleteQuery = supabase
      .from("feed_collection_prompts")
      .delete()
      .eq("collection_id", collectionId);
    if (promptIds.length > 0) {
      deleteQuery = deleteQuery.not(
        "prompt_id",
        "in",
        `(${promptIds.join(",")})`,
      );
    }
    const { error: deleteError } = await deleteQuery;
    if (deleteError) throw new Error(deleteError.message);
    setFeedCollectionPrompts((current) => [
      ...current.filter((item) => item.collection_id !== collectionId),
      ...promptIds.map((promptId, index) => ({
        collection_id: collectionId,
        prompt_id: promptId,
        sort_order: index,
      })),
    ]);
  }

  async function toggleFavorite(promptId: string) {
    if (!supabase || !profile) return;
    const isFavorite = favorites.includes(promptId);
    const result = isFavorite
      ? await supabase
          .from("prompt_favorites")
          .delete()
          .eq("user_id", profile.id)
          .eq("prompt_id", promptId)
          .select("prompt_id")
          .maybeSingle()
      : await supabase
          .from("prompt_favorites")
          .insert({ user_id: profile.id, prompt_id: promptId })
          .select("prompt_id")
          .maybeSingle();

    if (result.error || !result.data) {
      setFavoritesError(
        result.error?.message
          ? `${favoritesMigrationError} (${result.error.message})`
          : "O favorito selecionado não foi encontrado.",
      );
      return;
    }
    setFavorites((current) =>
      isFavorite
        ? current.filter((favoriteId) => favoriteId !== promptId)
        : [...current, promptId],
    );
    setFavoritesError("");
  }

  async function refreshFavorites() {
    if (!supabase || !profile) return;
    const { data, error: refreshError } = await supabase
      .from("prompt_favorites")
      .select("prompt_id")
      .eq("user_id", profile.id);
    if (refreshError) {
      setFavoritesError(favoritesMigrationError);
      return;
    }
    setFavorites(data.map((item) => item.prompt_id));
    setFavoritesError("");
  }

  async function deletePrompt() {
    const prompt = promptToDelete;
    if (!supabase || profile?.role !== "admin" || !prompt) return;
    setIsDeletingPrompt(true);
    const { data, error: deleteError } = await supabase
      .from("prompts")
      .delete()
      .eq("id", prompt.id)
      .select("id")
      .maybeSingle();
    if (deleteError || !data) {
      setError("Não foi possível excluir o card. Tente novamente.");
      return;
    }
    setIsDeletingPrompt(false);
    setPrompts((current) => current.filter((item) => item.id !== prompt.id));
    setFavorites((current) => current.filter((id) => id !== prompt.id));
    setPromptToDelete(null);
  }

  async function saveAccountName(name: string) {
    if (!supabase || !profile) throw new Error("Não foi possível identificar sua conta.");
    const { data, error: saveError } = await supabase
      .from("profiles")
      .update({ full_name: name })
      .eq("id", profile.id)
      .select("id")
      .maybeSingle();
    if (saveError || !data) {
      throw new Error(
        saveError?.message ??
          "Não foi possível atualizar o nome. Confirme se a migration 202611230002_dashboard_features.sql foi aplicada.",
      );
    }
    setProfile((current) => current ? { ...current, full_name: name } : current);
    const currentAuthUser = useAuthStore.getState().user;
    if (currentAuthUser) setAuthUser({ ...currentAuthUser, name });
  }

  async function changePassword(password: string) {
    if (!supabase) throw new Error("Configure o acesso ao Supabase para alterar sua senha.");
    const { error: passwordError } = await supabase.auth.updateUser({ password });
    if (passwordError) throw new Error(passwordError.message);
  }

  async function signOut() {
    if (supabase) {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError("Não foi possível encerrar a sessão. Tente novamente.");
        return;
      }
    }
    setAuthUser(null);
    router.replace("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fffaf2] px-5 py-8" aria-busy="true">
        <div className="mx-auto w-full max-w-7xl">
          <p className="text-sm font-semibold text-[#81788a]">Abrindo sua biblioteca...</p>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-[#ece6f0] bg-white"
              >
                <div className="aspect-[4/5] bg-[#e9e2f2]" />
                <div className="space-y-2.5 p-4">
                  <div className="h-3.5 w-3/4 rounded bg-[#e9e2f2]" />
                  <div className="h-3 w-full rounded bg-[#f0eaf6]" />
                  <div className="h-9 w-full rounded-lg bg-[#e9e2f2]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error || !profile || !supabase) {
    async function retryDashboard() {
      setError("");
      setLoading(true);
      try {
        await loadDashboard();
      } catch {
        setError("Não foi possível carregar o dashboard. Tente novamente.");
        setLoading(false);
      }
    }

    return (
      <main className="grid min-h-screen place-items-center bg-[#fffaf2] px-5">
        <div role="alert" className="max-w-xl rounded-2xl border border-rose-200 bg-white p-6 text-sm leading-6 text-rose-800 shadow-sm">
          <p>{error || "Não foi possível abrir o dashboard."}</p>
          <button
            type="button"
            onClick={() => void retryDashboard()}
            className="mt-5 rounded-xl bg-[#ff7a1a] px-4 py-2.5 font-bold text-white"
          >
            Tentar novamente
          </button>
          <button
            type="button"
            onClick={() => void signOut()}
            className="ml-3 mt-5 rounded-xl border border-[#e7e2eb] px-4 py-2.5 font-bold text-[#ff7a1a]"
          >
            Sair e voltar ao login
          </button>
        </div>
      </main>
    );
  }

  const role = profile.role as UserRole;
  const accessBlocked =
    role !== "admin" &&
    (profile.access_status !== "approved" ||
      profile.payment_status !== "paid" ||
      accessExpired);
  const authUser = useAuthStore.getState().user;
  const user = {
    id: profile.id,
    name: profile.full_name || authUser?.name || "Cliente",
    email: authUser?.email ?? "",
  };
  const selectedSubniche =
    subniches.find((item) => item.id === selectedSubnicheId) ?? null;

  function openSubniche(subnicheId: string) {
    setSelectedSubnicheId(subnicheId);
    setSection("library");
  }

  let content: ReactNode;
  if (accessBlocked && section !== "account") {
    content = (
      <AccessGate
        name={profile.full_name || "cliente"}
        accessStatus={profile.access_status}
        paymentStatus={profile.payment_status}
        onManageAccount={() => setSection("account")}
      />
    );
  } else if (section === "account") {
    content = (
      <AccountSettings
        name={profile.full_name || ""}
        email={user.email}
        onSaveName={saveAccountName}
        onChangePassword={changePassword}
      />
    );
  } else if (role === "admin" && section === "users") {
    content = <AdminUsers getAccessToken={getAccessToken} />;
  } else if (section === "niches") {
    content = (
      <NicheExplorer
        niches={niches}
        subniches={subniches}
        prompts={prompts}
        isAdmin={role === "admin"}
        onOpenSubniche={openSubniche}
        onSaveNiche={saveNiche}
        onSaveSubniche={saveSubniche}
      />
    );
  } else if (section === "home") {
    content = (
      <HomeOverview
        niches={niches}
        subniches={subniches}
        prompts={prompts}
        onOpenSubniche={openSubniche}
        onExploreNiches={() => setSection("niches")}
      />
    );
  } else if (section === "feed") {
    content = (
      <FeedCollections
        collections={feedCollections}
        collectionPrompts={feedCollectionPrompts}
        prompts={prompts}
        subniches={subniches}
        favorites={favorites}
        isAdmin={role === "admin"}
        migrationMissing={feedMigrationMissing}
        onToggleFavorite={(promptId) => void toggleFavorite(promptId)}
        onSaveCollection={saveFeedCollection}
        onDeleteCollection={deleteFeedCollection}
        onSaveCollectionPrompts={saveFeedCollectionPrompts}
      />
    );
  } else if (section === "videos") {
    content = (
      <VideoLibrary
        niches={niches}
        subniches={subniches}
        prompts={prompts}
        favorites={favorites}
        onToggleFavorite={(promptId) => void toggleFavorite(promptId)}
      />
    );
  } else if (section === "favorites" && favoritesError) {
    content = (
      <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-6 text-center shadow-sm sm:p-9">
        <h1 className="text-xl font-extrabold text-[#30253b]">Favoritos indisponíveis</h1>
        <p role="alert" className="mt-2 text-sm leading-6 text-[#81788a]">
          {favoritesError}
        </p>
        <button
          type="button"
          onClick={() => void refreshFavorites()}
          className="mt-5 rounded-xl bg-[#ff7a1a] px-4 py-2.5 text-xs font-bold text-white"
        >
          Tentar novamente
        </button>
      </section>
    );
  } else {
    content = (
      <PromptLibrary
        key={`${section}-${selectedSubniche?.id ?? "all"}`}
        niches={niches}
        subniches={subniches}
        prompts={prompts}
        isAdmin={role === "admin"}
        favorites={favorites}
        favoritesOnly={section === "favorites"}
        initialNicheId={section === "library" ? selectedSubniche?.niche_id ?? null : null}
        initialSubnicheId={section === "library" ? selectedSubniche?.id ?? null : null}
        onSave={savePrompt}
        onDelete={setPromptToDelete}
        onToggleFavorite={(promptId) => void toggleFavorite(promptId)}
      />
    );
  }

  return (
    <DashboardShell
      user={user}
      role={role}
      section={section}
      onSectionChange={setSection}
      onSignOut={() => void signOut()}
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {favoritesError && section !== "favorites" && (
        <p role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {favoritesError}
        </p>
      )}
      {content}
      <ConfirmationModal
        isOpen={Boolean(promptToDelete)}
        title="Excluir card?"
        text={promptToDelete ? `O card “${promptToDelete.title}” será excluído permanentemente. Essa ação não pode ser desfeita.` : ""}
        confirmText="Excluir card"
        isConfirming={isDeletingPrompt}
        onClose={() => setPromptToDelete(null)}
        onConfirm={() => void deletePrompt()}
      />
    </DashboardShell>
  );
}
