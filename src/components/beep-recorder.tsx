import { MicIcon, SquareIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { analyzeBeeps, describeBeeps, type BeepAnalysis } from "@/lib/beep-detector";

const MAX_SECONDS = 20;
const SAMPLE_EVERY_MS = 20;

type Phase = "idle" | "recording" | "done" | "blocked";

type Session = { stop: () => { levels: number[]; frameMs: number } };

async function startListening(onLevel: (level: number, elapsedMs: number) => void): Promise<Session> {
  // Voice clean-up filters would erase the beeps, so they are turned off.
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0;
  context.createMediaStreamSource(stream).connect(analyser);
  const bins = new Uint8Array(analyser.frequencyBinCount);
  const hzPerBin = context.sampleRate / analyser.fftSize;
  // PC speaker beeps sit roughly between 300 Hz and 4 kHz.
  const low = Math.ceil(300 / hzPerBin);
  const high = Math.min(bins.length - 1, Math.floor(4000 / hzPerBin));
  const levels: number[] = [];
  const startedAt = performance.now();
  const timer = window.setInterval(() => {
    analyser.getByteFrequencyData(bins);
    let loudest = 0;
    for (let i = low; i <= high; i++) loudest = Math.max(loudest, bins[i] ?? 0);
    levels.push(loudest);
    onLevel(loudest, performance.now() - startedAt);
  }, SAMPLE_EVERY_MS);

  return {
    stop: () => {
      window.clearInterval(timer);
      const elapsed = performance.now() - startedAt;
      for (const track of stream.getTracks()) track.stop();
      void context.close();
      return { levels, frameMs: levels.length > 0 ? elapsed / levels.length : SAMPLE_EVERY_MS };
    },
  };
}

export function BeepRecorder({
  open,
  onOpenChange,
  onUse,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUse: (pattern: string) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [analysis, setAnalysis] = useState<BeepAnalysis | null>(null);
  const session = useRef<Session | null>(null);

  const finish = useCallback(() => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    const { levels, frameMs } = current.stop();
    setAnalysis(analyzeBeeps(levels, frameMs));
    setPhase("done");
  }, []);

  const start = useCallback(async () => {
    setAnalysis(null);
    setSeconds(0);
    try {
      session.current = await startListening((loudness, elapsedMs) => {
        setLevel(loudness);
        setSeconds(Math.floor(elapsedMs / 1000));
        if (elapsedMs >= MAX_SECONDS * 1000) finish();
      });
      setPhase("recording");
    } catch {
      setPhase("blocked");
    }
  }, [finish]);

  // Closing the window always releases the microphone.
  useEffect(() => {
    if (open) return;
    session.current?.stop();
    session.current = null;
    setPhase("idle");
    setAnalysis(null);
  }, [open]);
  useEffect(() => () => void session.current?.stop(), []);

  const heard = analysis !== null && analysis.beeps.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">Gravar os bips do computador</DialogTitle>
          <DialogDescription>
            Chegue o microfone perto do computador, toque em gravar e ligue o PC. Deixe o padrão tocar uma ou duas
            vezes.
          </DialogDescription>
        </DialogHeader>

        {phase === "idle" ? (
          <Button size="lg" className="h-12 w-full" onClick={() => void start()}>
            <MicIcon /> Começar a gravar
          </Button>
        ) : null}

        {phase === "recording" ? (
          <div className="space-y-4">
            <div
              className="flex h-20 items-end justify-center gap-1 rounded-xl bg-muted p-3"
              role="img"
              aria-label="Volume do som captado"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-primary transition-[height] duration-75"
                  style={{ height: `${Math.max(8, Math.min(100, (level / 255) * 100 * (0.55 + ((i * 7) % 10) / 20)))}%` }}
                />
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              Ouvindo… {seconds}s de {MAX_SECONDS}s
            </p>
            <Button size="lg" variant="destructive" className="h-12 w-full" onClick={finish}>
              <SquareIcon /> Parar
            </Button>
          </div>
        ) : null}

        {phase === "done" && analysis ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-muted p-4" aria-live="polite">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">O que eu ouvi</p>
              <p className="mt-1 font-display text-lg font-semibold">{describeBeeps(analysis)}</p>
              {heard ? (
                <div className="mt-3 flex flex-wrap items-center gap-1.5" aria-hidden>
                  {analysis.groups.map((group, g) => (
                    <span key={g} className="mr-3 flex items-center gap-1.5">
                      {group.map((kind, i) => (
                        <span key={i} className={`h-3 rounded-full bg-primary ${kind === "longo" ? "w-9" : "w-3"}`} />
                      ))}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Tente de novo com o microfone mais perto do computador e sem barulho por perto. Se preferir, é só
                  escrever quantos bips você ouviu.
                </p>
              )}
            </div>
            {heard ? (
              <p className="text-sm text-muted-foreground">
                Confira se bate com o que você ouviu. Se não bater, grave de novo.
              </p>
            ) : null}
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" className="h-11" onClick={() => void start()}>
                Gravar de novo
              </Button>
              {heard ? (
                <Button
                  className="h-11"
                  onClick={() => {
                    onUse(describeBeeps(analysis));
                    onOpenChange(false);
                  }}
                >
                  Usar este resultado
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {phase === "blocked" ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-muted p-4 text-sm">
              Não consegui usar o microfone. Permita o acesso ao microfone no navegador e tente de novo, ou escreva
              quantos bips você ouviu.
            </p>
            <Button className="h-11 w-full" onClick={() => void start()}>
              Tentar de novo
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
