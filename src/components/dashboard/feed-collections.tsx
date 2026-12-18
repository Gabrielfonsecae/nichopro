"use client";

import {
  ArrowLeft,
  LayoutGrid,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { PromptCard } from "@/components/dashboard/prompt-card";
import { PromptDetail } from "@/components/dashboard/prompt-detail";
import type {
  FeedCollection,
  FeedCollectionInput,
  FeedCollectionPrompt,
  Prompt,
  Subniche,
} from "@/lib/dashboard/types";

type FeedCollectionsProps = {
  collections: FeedCollection[];
  collectionPrompts: FeedCollectionPrompt[];
  prompts: Prompt[];
  subniches: Subniche[];
  favorites: string[];
  isAdmin: boolean;
  migrationMissing: boolean;
  onToggleFavorite: (promptId: string) => void;
  onSaveCollection: (
    input: FeedCollectionInput,
    id?: string,
  ) => Promise<string>;
  onDeleteCollection: (collection: FeedCollection) => Promise<boolean>;
  onSaveCollectionPrompts: (
    collectionId: string,
    promptIds: string[],
  ) => Promise<void>;
};

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-[#e7e2eb] bg-white px-3.5 text-sm text-[#30253b] outline-none focus:border-[#ff7a1a] focus:ring-4 focus:ring-orange-100";

export function FeedCollections({
  collections,
  collectionPrompts,
  prompts,
  subniches,
  favorites,
  isAdmin,
  migrationMissing,
  onToggleFavorite,
  onSaveCollection,
  onDeleteCollection,
  onSaveCollectionPrompts,
}: FeedCollectionsProps) {
  const [openCollectionId, setOpenCollectionId] = useState<string | null>(null);
  const [editing, setEditing] = useState<FeedCollection | "new" | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);

  const promptById = useMemo(
    () => new Map(prompts.map((prompt) => [prompt.id, prompt])),
    [prompts],
  );
  const subnicheName = useMemo(
    () => new Map(subniches.map((subniche) => [subniche.id, subniche.name])),
    [subniches],
  );

  function promptsOf(collectionId: string): Prompt[] {
    return collectionPrompts
      .filter((item) => item.collection_id === collectionId)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((item) => promptById.get(item.prompt_id))
      .filter((prompt): prompt is Prompt => Boolean(prompt));
  }

  const openCollection =
    collections.find((collection) => collection.id === openCollectionId) ??
    null;

  if (migrationMissing) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-white p-6 text-center shadow-sm sm:p-9">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff1e2] text-[#e8660d]">
          <LayoutGrid size={26} />
        </span>
        <h1 className="mt-5 text-xl font-extrabold text-[#21182d]">
          Feed em preparação
        </h1>
        <p role="alert" className="mt-2 text-sm leading-6 text-[#81788a]">
          As coleções de feed ainda não foram ativadas no banco de dados.
          Aplique a migration{" "}
          <strong>202612170001_feed_collections.sql</strong> no Supabase para
          liberar esta área. O restante da biblioteca continua funcionando
          normalmente.
        </p>
      </section>
    );
  }

  return (
    <div>
      {!openCollection && (
        <>
          <section className="relative overflow-hidden rounded-[26px] bg-[#170b24] p-6 text-white sm:p-9">
            <div className="absolute -right-10 -top-20 size-72 rounded-full bg-[#ff7a1a]/25 blur-3xl" />
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-[#ffb27a]">
                <LayoutGrid size={13} /> COLEÇÕES DE FEED
              </span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.035em] sm:text-4xl">
                Feeds harmonizados, prontos para postar.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
                Coleções de prompts que combinam entre si para o seu Instagram
                ficar com cara de agência. Abra uma coleção, copie os prompts
                na ordem e monte o feed completo.
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setEditing("new")}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff7a1a] px-4 text-xs font-black text-[#2a1400] transition hover:bg-[#ffb27a]"
                >
                  <Plus size={15} /> Nova coleção
                </button>
              )}
            </div>
          </section>

          {collections.length === 0 ? (
            <section className="mt-8 rounded-3xl border border-dashed border-[#ffd9b3] bg-white p-8 text-center sm:p-12">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#fff1e2] text-[#e8660d]">
                <LayoutGrid size={26} />
              </span>
              <h2 className="mt-5 text-lg font-extrabold text-[#21182d]">
                Nenhuma coleção de feed ainda
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#81788a]">
                {isAdmin
                  ? "Crie a primeira coleção, dê um nome a ela e escolha os prompts que harmonizam o feed."
                  : "As coleções de feed harmonizado estão a caminho. Volte em breve para ver as novidades."}
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setEditing("new")}
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff7a1a] px-4 text-xs font-black text-[#2a1400] transition hover:bg-[#ffb27a]"
                >
                  <Plus size={15} /> Nova coleção
                </button>
              )}
            </section>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {collections.map((collection) => {
                const collectionItems = promptsOf(collection.id);
                const previewImages = [
                  ...(collection.cover_image_url
                    ? [collection.cover_image_url]
                    : []),
                  ...collectionItems.map((prompt) => prompt.image_url),
                ].slice(0, 9);
                return (
                  <article
                    key={collection.id}
                    className="overflow-hidden rounded-3xl border border-[#f0e2d2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-950/5"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenCollectionId(collection.id)}
                      aria-label={`Abrir coleção ${collection.name}`}
                      className="block w-full text-left"
                    >
                      <span className="grid grid-cols-3 gap-0.5 bg-[#170b24]">
                        {previewImages.length > 0 ? (
                          previewImages.map((imageUrl, index) => (
                            <span
                              key={`${collection.id}-${index}`}
                              aria-hidden="true"
                              className="aspect-square bg-cover bg-center"
                              style={{ backgroundImage: `url("${imageUrl}")` }}
                            />
                          ))
                        ) : (
                          <span className="col-span-3 grid aspect-[3/1] place-items-center text-[#ffb27a]">
                            <LayoutGrid size={28} />
                          </span>
                        )}
                      </span>
                      <span className="block p-5">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-base font-extrabold text-[#21182d]">
                            {collection.name}
                          </span>
                          {!collection.is_published && (
                            <span className="shrink-0 rounded-full bg-[#fff1e2] px-2 py-0.5 text-[10px] font-bold text-[#b34d00]">
                              Não publicada
                            </span>
                          )}
                        </span>
                        {collection.description && (
                          <span className="mt-1.5 line-clamp-2 block text-xs leading-5 text-[#81788a]">
                            {collection.description}
                          </span>
                        )}
                        <span className="mt-3 inline-flex rounded-full bg-[#ff7a1a] px-2.5 py-1 text-[11px] font-black text-[#2a1400]">
                          {collectionItems.length}{" "}
                          {collectionItems.length === 1
                            ? "prompt"
                            : "prompts"}{" "}
                          ›
                        </span>
                      </span>
                    </button>
                    {isAdmin && (
                      <div className="flex gap-2 border-t border-[#f0e2d2] px-5 py-3">
                        <button
                          type="button"
                          onClick={() => setEditing(collection)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#ffd9b3] px-3 text-[11px] font-bold text-[#e8660d] transition hover:bg-[#fff7ea]"
                        >
                          <Pencil size={12} /> Editar coleção
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteCollection(collection)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-[11px] font-bold text-rose-700 transition hover:bg-rose-50"
                        >
                          <Trash2 size={12} /> Excluir
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {openCollection && (
        <div>
          <button
            type="button"
            onClick={() => setOpenCollectionId(null)}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-[#ffd9b3] bg-white px-3 text-xs font-bold text-[#e8660d] transition hover:bg-[#fff7ea]"
          >
            <ArrowLeft size={14} /> Todas as coleções
          </button>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#e8660d]">
                Coleção de feed
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#21182d] sm:text-3xl">
                {openCollection.name}
                {!openCollection.is_published && (
                  <span className="ml-3 align-middle rounded-full bg-[#fff1e2] px-2.5 py-1 text-[10px] font-bold text-[#b34d00]">
                    Não publicada
                  </span>
                )}
              </h1>
              {openCollection.description && (
                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#81788a]">
                  {openCollection.description}
                </p>
              )}
            </div>
            {isAdmin && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(openCollection)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#ffd9b3] bg-white px-3 text-xs font-bold text-[#e8660d] transition hover:bg-[#fff7ea]"
                >
                  <Pencil size={13} /> Editar coleção
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void onDeleteCollection(openCollection).then((deleted) => {
                      if (deleted) setOpenCollectionId(null);
                    });
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-50"
                >
                  <Trash2 size={13} /> Excluir
                </button>
              </div>
            )}
          </div>

          {promptsOf(openCollection.id).length === 0 ? (
            <section className="mt-8 rounded-3xl border border-dashed border-[#ffd9b3] bg-white p-8 text-center">
              <h2 className="text-base font-extrabold text-[#21182d]">
                Esta coleção ainda não tem prompts
              </h2>
              <p className="mt-2 text-sm text-[#81788a]">
                {isAdmin
                  ? "Edite a coleção e escolha os prompts que vão harmonizar este feed."
                  : "Os prompts desta coleção estão sendo preparados."}
              </p>
            </section>
          ) : (
            <>
              <section
                aria-label="Prévia do feed harmonizado"
                className="mx-auto mt-8 max-w-xl overflow-hidden rounded-3xl border border-[#f0e2d2] bg-white shadow-sm"
              >
                <div className="flex items-center gap-2 border-b border-[#f0e2d2] px-4 py-3">
                  <span className="grid size-8 place-items-center rounded-full bg-[#170b24] text-[#ffb27a]">
                    <LayoutGrid size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#21182d]">
                      {openCollection.name}
                    </p>
                    <p className="text-[11px] text-[#81788a]">
                      Prévia do feed · {promptsOf(openCollection.id).length}{" "}
                      artes na ordem
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-0.5">
                  {promptsOf(openCollection.id).map((prompt) => (
                    <button
                      key={prompt.id}
                      type="button"
                      onClick={() => setSelectedPrompt(prompt)}
                      aria-label={`Ver ${prompt.title}`}
                      className="aspect-square bg-cover bg-center transition hover:opacity-90"
                      style={{
                        backgroundImage: `url("${prompt.image_url}")`,
                      }}
                    />
                  ))}
                </div>
              </section>

              <h2 className="mt-10 text-lg font-extrabold text-[#21182d]">
                Prompts da coleção
              </h2>
              <p className="mt-1 text-xs text-[#81788a]">
                Copie cada prompt na ordem da grade para montar o feed
                harmonizado.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {promptsOf(openCollection.id).map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    prompt={prompt}
                    subnicheName={subnicheName.get(prompt.subniche_id) ?? "Feed"}
                    isAdmin={false}
                    isFavorite={favorites.includes(prompt.id)}
                    onOpen={() => setSelectedPrompt(prompt)}
                    onEdit={() => setSelectedPrompt(prompt)}
                    onToggleFavorite={() => onToggleFavorite(prompt.id)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {editing && (
        <FeedCollectionEditor
          key={editing === "new" ? "new" : editing.id}
          collection={editing === "new" ? null : editing}
          prompts={prompts}
          initialPromptIds={
            editing === "new"
              ? []
              : collectionPrompts
                  .filter((item) => item.collection_id === editing.id)
                  .sort((a, b) => a.sort_order - b.sort_order)
                  .map((item) => item.prompt_id)
          }
          onClose={() => setEditing(null)}
          onSaveCollection={onSaveCollection}
          onSaveCollectionPrompts={onSaveCollectionPrompts}
        />
      )}

      {selectedPrompt && (
        <PromptDetail
          prompt={selectedPrompt}
          isFavorite={favorites.includes(selectedPrompt.id)}
          onClose={() => setSelectedPrompt(null)}
          onToggleFavorite={() => onToggleFavorite(selectedPrompt.id)}
        />
      )}
    </div>
  );
}

type FeedCollectionEditorProps = {
  collection: FeedCollection | null;
  prompts: Prompt[];
  initialPromptIds: string[];
  onClose: () => void;
  onSaveCollection: (
    input: FeedCollectionInput,
    id?: string,
  ) => Promise<string>;
  onSaveCollectionPrompts: (
    collectionId: string,
    promptIds: string[],
  ) => Promise<void>;
};

function FeedCollectionEditor({
  collection,
  prompts,
  initialPromptIds,
  onClose,
  onSaveCollection,
  onSaveCollectionPrompts,
}: FeedCollectionEditorProps) {
  const [name, setName] = useState(collection?.name ?? "");
  const [description, setDescription] = useState(collection?.description ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    collection?.cover_image_url ?? "",
  );
  const [isPublished, setIsPublished] = useState(
    collection?.is_published ?? true,
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(initialPromptIds);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const visiblePrompts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = term
      ? prompts.filter((prompt) =>
          prompt.title.toLowerCase().includes(term),
        )
      : prompts;
    return filtered.slice(0, 60);
  }, [prompts, search]);

  function togglePrompt(promptId: string) {
    setSelectedIds((current) =>
      current.includes(promptId)
        ? current.filter((id) => id !== promptId)
        : [...current, promptId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Dê um nome para a coleção.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const collectionId = await onSaveCollection(
        {
          name: name.trim(),
          description: description.trim(),
          cover_image_url: coverImageUrl.trim(),
          is_published: isPublished,
        },
        collection?.id,
      );
      await onSaveCollectionPrompts(collectionId, selectedIds);
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Não foi possível salvar a coleção.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#150c20]/65 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="feed-collection-editor-title"
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#e8660d]">
              Administração do Feed
            </p>
            <h2
              id="feed-collection-editor-title"
              className="mt-1 text-xl font-extrabold text-[#21182d]"
            >
              {collection ? "Editar coleção" : "Nova coleção"}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fechar editor de coleção"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full bg-[#fff7ea] text-[#e8660d] hover:bg-[#fff1e2]"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="block text-xs font-bold text-[#30253b]">
            Nome da coleção
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Feed Hamburgueria Vermelho"
              className={inputClass}
              required
            />
          </label>
          <label className="mt-4 block text-xs font-bold text-[#30253b]">
            Descrição
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Para quem é esta coleção e como o feed fica harmonizado."
              rows={2}
              className="mt-1.5 w-full resize-y rounded-xl border border-[#e7e2eb] bg-white px-3.5 py-3 text-sm text-[#30253b] outline-none focus:border-[#ff7a1a] focus:ring-4 focus:ring-orange-100"
            />
          </label>
          <label className="mt-4 block text-xs font-bold text-[#30253b]">
            URL da capa (opcional)
            <input
              value={coverImageUrl}
              onChange={(event) => setCoverImageUrl(event.target.value)}
              placeholder="https://… (sem capa, usamos as artes dos prompts)"
              className={inputClass}
            />
          </label>
          <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#30253b]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="size-4 accent-[#ff7a1a]"
            />
            Coleção publicada (visível para os clientes)
          </label>

          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#21182d]">
                Prompts da coleção
              </h3>
              <span className="rounded-full bg-[#fff1e2] px-2.5 py-1 text-[11px] font-bold text-[#b34d00]">
                {selectedIds.length} selecionado
                {selectedIds.length === 1 ? "" : "s"} · a ordem de seleção é a
                ordem do feed
              </span>
            </div>
            <label className="relative mt-3 block">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#81788a]"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar prompt pelo título…"
                aria-label="Buscar prompt pelo título"
                className="h-11 w-full rounded-xl border border-[#e7e2eb] bg-white pl-10 pr-3.5 text-sm text-[#30253b] outline-none focus:border-[#ff7a1a] focus:ring-4 focus:ring-orange-100"
              />
            </label>
            <div className="mt-3 max-h-72 space-y-1 overflow-y-auto rounded-2xl border border-[#f0e2d2] bg-[#fffaf2] p-2">
              {visiblePrompts.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[#81788a]">
                  Nenhum prompt encontrado com esse título.
                </p>
              ) : (
                visiblePrompts.map((prompt) => {
                  const order = selectedIds.indexOf(prompt.id);
                  const checked = order >= 0;
                  return (
                    <label
                      key={prompt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition ${
                        checked ? "bg-[#fff1e2]" : "hover:bg-white"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePrompt(prompt.id)}
                        className="size-4 shrink-0 accent-[#ff7a1a]"
                      />
                      <span
                        aria-hidden="true"
                        className="size-10 shrink-0 rounded-lg bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${prompt.image_url}")`,
                        }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-[#30253b]">
                          {prompt.title}
                        </span>
                        <span className="block truncate text-[11px] text-[#81788a]">
                          {prompt.category}
                          {prompt.is_published ? "" : " · não publicado"}
                        </span>
                      </span>
                      {checked && (
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#ff7a1a] text-[11px] font-black text-[#2a1400]">
                          {order + 1}
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>
            <p className="mt-2 text-[11px] text-[#81788a]">
              Mostrando até 60 prompts por busca. Use a busca para encontrar os
              demais; os já selecionados continuam salvos mesmo fora da lista.
            </p>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#ff7a1a] px-4 text-sm font-black text-[#2a1400] transition hover:bg-[#e8660d] disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {collection ? "Salvar coleção" : "Criar coleção"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-xl border border-[#ffd9b3] px-4 text-sm font-bold text-[#e8660d] transition hover:bg-[#fff7ea]"
            >
              Cancelar
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
