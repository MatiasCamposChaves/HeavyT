import { useEffect, useRef, useState } from "react"

export default function ExerciseImage({ src, name, className = "w-full max-w-md" }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  if (!src) return null

  return <>
    <button aria-label={`Ampliar imagen de ${name}`} className={`block cursor-zoom-in overflow-hidden rounded-md border border-[#3b4049] bg-white p-0 focus-visible:outline-2 focus-visible:outline-[#e5253b] ${className}`} onClick={() => setOpen(true)} title={`Ampliar ${name}`} type="button">
      <img alt={name} className="aspect-[2/1] w-full object-contain" decoding="async" height="700" loading="lazy" src={src} width="1400" />
    </button>
    <dialog aria-label={`Imagen de ${name}`} className="m-auto max-h-[95dvh] w-[calc(100%-2rem)] max-w-5xl overflow-y-auto rounded-lg border border-[#3b4049] bg-[#171a20] p-4 text-white backdrop:bg-black/80" onCancel={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setOpen(false) }} onClose={() => setOpen(false)} ref={dialog}>
      {open && <>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="m-0 min-w-0 break-words text-base font-extrabold">{name}</h2>
          <button aria-label="Cerrar imagen" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#3b4049] bg-transparent hover:bg-[#c91f33]" onClick={() => setOpen(false)} title="Cerrar imagen" type="button"><i aria-hidden="true" className="bi bi-x-lg" /></button>
        </div>
        <img alt={name} className="max-h-[75dvh] w-full bg-white object-contain" src={src} />
      </>}
    </dialog>
  </>
}
