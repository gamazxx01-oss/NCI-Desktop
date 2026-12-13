import { AudioLinesIcon, CameraIcon, ImagePlusIcon, XIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  PromptInput,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { BeepRecorder } from "@/components/beep-recorder";
import { MAX_IMAGES_PER_MESSAGE } from "@/lib/chat-request";
import { resizeImageToDataUrl } from "@/lib/image-resize";
import type { ChatStatus, Part } from "@/lib/threads";

function Attachments({ beep, onRemoveBeep }: { beep: string | null; onRemoveBeep: () => void }) {
  const attachments = usePromptInputAttachments();
  if (attachments.files.length === 0 && !beep) return null;
  return (
    <PromptInputHeader className="flex-wrap gap-2 px-3 pt-3">
      {attachments.files.map((file) => (
        <span key={file.id} className="relative">
          <img src={file.url} alt="Foto anexada" className="size-16 rounded-lg border border-border object-cover" />
          <button
            type="button"
            aria-label="Remover foto"
            onClick={() => attachments.remove(file.id)}
            className="absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-foreground text-background"
          >
            <XIcon className="size-3.5" />
          </button>
        </span>
      ))}
      {beep ? (
        <span className="flex items-center gap-2 rounded-lg bg-accent py-1.5 pr-1.5 pl-3 text-sm text-accent-foreground">
          <AudioLinesIcon className="size-4 shrink-0" />
          <span className="min-w-0">{beep}</span>
          <button
            type="button"
            aria-label="Remover bips"
            onClick={onRemoveBeep}
            className="grid size-6 shrink-0 place-items-center rounded-full hover:bg-background/60"
          >
            <XIcon className="size-3.5" />
          </button>
        </span>
      ) : null}
    </PromptInputHeader>
  );
}

function Tools({ onRecord }: { onRecord: () => void }) {
  const attachments = usePromptInputAttachments();
  const camera = useRef<HTMLInputElement>(null);
  return (
    <PromptInputTools className="flex-wrap">
      {/* Opens the camera on a phone; on a computer it falls back to choosing a file. */}
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        data-testid="camera-input"
        onChange={(event) => {
          const taken = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (taken.length > 0) attachments.add(taken);
        }}
      />
      <PromptInputButton size="sm" onClick={attachments.openFileDialog}>
        <ImagePlusIcon />
        <span>Adicionar foto</span>
      </PromptInputButton>
      <PromptInputButton size="sm" onClick={() => camera.current?.click()}>
        <CameraIcon />
        <span>Tirar foto</span>
      </PromptInputButton>
      <PromptInputButton size="sm" onClick={onRecord}>
        <AudioLinesIcon />
        <span>Gravar bips</span>
      </PromptInputButton>
    </PromptInputTools>
  );
}

export function Composer({
  status,
  onSend,
  onStop,
  placeholder = "Conte o que está acontecendo…",
}: {
  status: ChatStatus;
  onSend: (parts: Part[]) => void;
  onStop?: () => void;
  placeholder?: string;
}) {
  const [beep, setBeep] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  const focus = useCallback(() => wrapper.current?.querySelector("textarea")?.focus(), []);
  // Typing stays ready: on arrival, after a reply ends and after the recorder closes.
  useEffect(() => {
    if (!recording) focus();
  }, [status, recording, focus]);

  const handleSubmit = async (message: PromptInputMessage) => {
    if (busy) throw new Error("busy");
    const text = message.text.trim();
    const photos = message.files.filter((file) => file.mediaType.startsWith("image/"));
    if (!text && photos.length === 0 && !beep) throw new Error("empty");
    setNotice(null);
    let images: string[];
    try {
      images = await Promise.all(photos.map((photo) => resizeImageToDataUrl(photo.url)));
    } catch {
      setNotice("Não consegui abrir uma das fotos. Tente outra imagem.");
      throw new Error("photo");
    }
    const parts: Part[] = [
      ...images.map((url) => ({ type: "image" as const, url })),
      ...(beep ? [{ type: "beep" as const, pattern: beep }] : []),
      ...(text ? [{ type: "text" as const, text }] : []),
    ];
    setBeep(null);
    onSend(parts);
  };

  return (
    <div ref={wrapper} className="w-full">
      <PromptInput
        accept="image/*"
        multiple
        maxFiles={MAX_IMAGES_PER_MESSAGE}
        onError={(error) =>
          setNotice(
            error.code === "max_files"
              ? `Dá para enviar até ${MAX_IMAGES_PER_MESSAGE} fotos por vez.`
              : "Aqui só entram fotos e imagens.",
          )
        }
        onSubmit={handleSubmit}
        className="rounded-2xl bg-card shadow-lift"
      >
        <Attachments beep={beep} onRemoveBeep={() => setBeep(null)} />
        <PromptInputTextarea placeholder={placeholder} aria-label="Sua mensagem" className="text-base" />
        <PromptInputFooter>
          <Tools onRecord={() => setRecording(true)} />
          <PromptInputSubmit
            status={busy ? status : "ready"}
            aria-label={busy ? "Parar resposta" : "Enviar"}
            {...(onStop ? { onStop } : {})}
          />
        </PromptInputFooter>
      </PromptInput>
      {notice ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {notice}
        </p>
      ) : null}
      <BeepRecorder open={recording} onOpenChange={setRecording} onUse={setBeep} />
    </div>
  );
}
