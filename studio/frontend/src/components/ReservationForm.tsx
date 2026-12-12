import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { telUrl, zaloUrl } from "~/lib/contact";
import { isValidVnPhone } from "~/lib/format";
import { fill } from "~/lib/i18n";
import { submitReservation, type ReservationRequest } from "~/lib/reservations";
import { CloseIcon } from "./Icons";
import { usePage } from "./PageContext";

interface ReservationFormProps {
  open: boolean;
  onClose: () => void;
}

type Field = "name" | "phone" | "partySize";
type Errors = Partial<Record<Field, string>>;

const EMPTY: ReservationRequest = { name: "", phone: "", partySize: 4, arrival: "", note: "" };

export function ReservationForm({ open, onClose }: ReservationFormProps) {
  const { cafe, ui } = usePage();
  const f = ui.form;
  const ref = useRef<HTMLDialogElement>(null);
  const uid = useId();
  const [values, setValues] = useState<ReservationRequest>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleClose() {
    onClose();
    if (status === "done") {
      setValues(EMPTY);
      setStatus("idle");
      setCopied(false);
    }
  }

  function validate(v: ReservationRequest): Errors {
    const e: Errors = {};
    if (!v.name.trim()) e.name = fill(f.required, { field: f.name.toLowerCase() });
    if (!v.phone.trim()) e.phone = fill(f.required, { field: f.phone.toLowerCase() });
    else if (!isValidVnPhone(v.phone)) e.phone = f.invalidPhone;
    if (!Number.isInteger(v.partySize) || v.partySize < 1 || v.partySize > 50) e.partySize = f.invalidPartySize;
    return e;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      await submitReservation(cafe.slug, values);
      setStatus("done");
    } catch {
      setStatus("idle");
    }
  }

  const message = fill(f.zaloMessage, {
    cafe: cafe.name,
    name: values.name.trim(),
    phone: values.phone.trim(),
    partySize: values.partySize,
    arrival: values.arrival ? values.arrival.replace("T", " ") : "—",
    note: values.note.trim() || "—",
  });

  function messageOnZalo() {
    if (!cafe.zalo) return;
    // zalo.me không hỗ trợ điền sẵn tin nhắn → sao chép nội dung để khách dán vào.
    // Gọi copy và mở cửa sổ đồng bộ trong cùng thao tác bấm để Safari/iOS không chặn popup.
    const copying = navigator.clipboard?.writeText(message);
    window.open(zaloUrl(cafe.zalo), "_blank", "noopener,noreferrer");
    copying?.then(
      () => setCopied(true),
      () => setCopied(false),
    );
  }

  const set = <K extends keyof ReservationRequest>(key: K, value: ReservationRequest[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const input =
    "mt-1.5 block w-full rounded-card border border-line bg-background px-4 py-3 text-base text-ink outline-none transition-colors duration-[var(--m-ui)] focus:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-[invalid=true]:border-cinnabar";

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-title`}
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-auto max-h-[92dvh] w-[min(36rem,calc(100%-1.5rem))] overflow-y-auto rounded-card bg-background p-0 text-ink shadow-2xl"
    >
      <div className="p-6 md:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 id={`${uid}-title`} className="t-h3 text-primary">
            {status === "done" ? f.successTitle : f.title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={f.close}
            className="-mr-2 -mt-1 flex size-11 shrink-0 items-center justify-center rounded-pill hover:bg-surface"
          >
            <CloseIcon />
          </button>
        </div>

        {status === "done" ? (
          <div role="status">
            <p className="text-muted">{cafe.zalo ? f.successBody : f.successBodyCall}</p>
            <pre className="mt-5 whitespace-pre-wrap rounded-card bg-surface p-4 font-body text-sm">{message}</pre>
            {cafe.zalo ? (
              <button type="button" onClick={messageOnZalo} className="btn btn-primary mt-6 w-full">
                {f.zaloCta}
              </button>
            ) : (
              <a href={telUrl(cafe.phone)} className="btn btn-primary mt-6 w-full">
                {f.callCta}
              </a>
            )}
            {copied && (
              <p className="mt-3 text-sm text-muted" aria-live="polite">
                {f.copied}
              </p>
            )}
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="grid gap-5">
            <p className="text-muted">{f.intro}</p>
            <div>
              <label htmlFor={`${uid}-name`} className="text-sm font-medium">
                {f.name} <span aria-hidden="true">*</span>
              </label>
              <input
                id={`${uid}-name`}
                className={input}
                autoComplete="name"
                required
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? `${uid}-name-err` : undefined}
              />
              {errors.name && (
                <p id={`${uid}-name-err`} className="mt-1.5 text-sm text-cinnabar">
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${uid}-phone`} className="text-sm font-medium">
                {f.phone} <span aria-hidden="true">*</span>
              </label>
              <input
                id={`${uid}-phone`}
                className={input}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="09xx xxx xxx"
                required
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
              />
              {errors.phone && (
                <p id={`${uid}-phone-err`} className="mt-1.5 text-sm text-cinnabar">
                  {errors.phone}
                </p>
              )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-partySize`} className="text-sm font-medium">
                  {f.partySize}
                </label>
                <input
                  id={`${uid}-partySize`}
                  className={input}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={50}
                  value={Number.isNaN(values.partySize) ? "" : values.partySize}
                  onChange={(e) => set("partySize", e.target.valueAsNumber)}
                  aria-invalid={errors.partySize ? true : undefined}
                  aria-describedby={errors.partySize ? `${uid}-partySize-err` : undefined}
                />
                {errors.partySize && (
                  <p id={`${uid}-partySize-err`} className="mt-1.5 text-sm text-cinnabar">
                    {errors.partySize}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`${uid}-arrival`} className="text-sm font-medium">
                  {f.arrival}
                </label>
                <input
                  id={`${uid}-arrival`}
                  className={input}
                  type="datetime-local"
                  value={values.arrival}
                  onChange={(e) => set("arrival", e.target.value)}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${uid}-note`} className="text-sm font-medium">
                {f.note}
              </label>
              <textarea
                id={`${uid}-note`}
                className={`${input} min-h-24 resize-y`}
                placeholder={f.notePlaceholder}
                value={values.note}
                onChange={(e) => set("note", e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={status === "sending"}>
              {status === "sending" ? f.sending : f.submit}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
