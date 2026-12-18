-- Seção Vídeos: prompt com vídeo de resultado aparece na escadinha
-- Vídeos -> nicho -> especialidade. Sem vídeo, fica só na biblioteca.
alter table public.prompts
  add column if not exists video_url text;

comment on column public.prompts.video_url is
  'URL do vídeo de resultado do prompt (amostra da seção Vídeos); null = prompt só de imagem.';
