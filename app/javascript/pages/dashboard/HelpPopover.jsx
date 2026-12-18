import { usePage } from "@inertiajs/react"
import { useEffect, useId, useRef, useState } from "react"

const helpByPath = [
  {
    match: /^\/admin\/users\/\d+\/edit$/,
    title: "Editar usuario",
    items: [
      "Puedes actualizar el nombre completo y el teléfono del cliente o entrenador.",
      "El correo y el rol no se modifican desde esta pantalla.",
      "Guardar cambios actualiza la cuenta; Cancelar vuelve al detalle sin guardar.",
    ],
  },
  {
    match: /^\/admin\/users\/\d+$/,
    title: "Detalle del usuario",
    items: [
      "Consulta el contacto, rol y estado de la cuenta.",
      "Para entrenadores se muestra la cantidad de clientes vinculados; para clientes, las rutinas asignadas y su entrenador.",
      "Editar usuario permite cambiar el nombre y teléfono.",
      "Bloquear usuario impide el acceso a HeavyT. Reactivar usuario devuelve el acceso conservando sus datos.",
    ],
  },
  {
    match: /^\/admin\/users$/,
    title: "Gestión de usuarios",
    items: [
      "Busca usuarios por nombre o correo y filtra por rol o estado.",
      "Pulsa Buscar para aplicar los filtros. Se muestran hasta 100 resultados.",
      "Esta lista contiene clientes y entrenadores; las cuentas de administrador no aparecen aquí.",
      "Abre una cuenta para consultar sus datos, editar nombre y teléfono, bloquearla o reactivarla.",
    ],
  },
  {
    match: /^\/(client|trainer|admin)\/profile$/,
    title: "Administrar perfil",
    items: [
      "Puedes actualizar tu nombre completo y teléfono.",
      "El correo identifica tu cuenta y por ahora no puede modificarse.",
      "Para cambiar la contraseña, escribe al menos 8 caracteres y repítela en Confirmar contraseña.",
      "Deja los dos campos de contraseña vacíos para conservar la actual.",
      "Pulsa Guardar perfil para aplicar los cambios. Cerrar sesión está en el encabezado.",
    ],
  },
  {
    match: /^\/trainer\/exercise-bank$/,
    title: "Banco de ejercicios",
    items: [
      "El catálogo HeavyT incluye ejercicios permanentes con imágenes, disponibles para todos los entrenadores sin tener que crearlos.",
      "Elige Todos, Catálogo HeavyT o Mis ejercicios. El buscador filtra por nombre, grupo muscular o equipo.",
      "Abre un grupo muscular para ver sus ejercicios y selecciona una imagen para ampliarla.",
      "Puedes crear, editar y eliminar tus ejercicios propios; el catálogo permanente está protegido.",
      "Al crear un ejercicio propio, indica nombre y grupo muscular. Equipo y notas son opcionales.",
      "Las series, repeticiones, descanso y peso se definen al agregar el ejercicio a una rutina.",
    ],
  },
  {
    match: /^\/trainer\/routines\/new$/,
    title: "Crear una rutina",
    items: [
      "Nombre: identifica la rutina para ti y tus clientes.",
      "Objetivo: indica si está enfocada en fuerza, hipertrofia o resistencia.",
      "Descripción: agrega información general o recomendaciones.",
      "Crear rutina guarda un borrador y abre su detalle para agregar ejercicios por día y asignar clientes.",
    ],
  },
  {
    match: /^\/trainer\/routines\/\d+\/edit$/,
    title: "Editar la rutina",
    items: [
      "Puedes cambiar el nombre, objetivo y descripción.",
      "Borrador oculta la rutina a los clientes. Activa permite consultarla a quienes tengan una asignación vigente.",
      "Guardar cambios actualiza la rutina; Cancelar vuelve al detalle sin guardar.",
      "Los ejercicios y clientes asignados se administran desde el detalle de la rutina.",
    ],
  },
  {
    match: /^\/trainer\/routines\/\d+$/,
    title: "Ejercicios y asignación",
    items: [
      "Primero selecciona el grupo muscular y luego el ejercicio guardado en el banco.",
      "Puedes usar el catálogo HeavyT o tus ejercicios propios. Selecciona una imagen disponible para ampliarla.",
      "Define las series, repeticiones por serie, descanso en segundos y peso sugerido en libras para esta rutina.",
      "Tipo de serie permite indicar serie normal, biserie, superserie o drop set.",
      "En biseries y superseries selecciona un segundo ejercicio del banco. El cliente registra repeticiones y peso por separado para cada ejercicio.",
      "En drop set indica cuántas bajadas de peso se harán después de la carga inicial. Cada bajada tendrá su propio registro.",
      "Agrega el ejercicio al día seleccionado. Abre un ejercicio guardado para editarlo y usa las flechas para cambiar su orden dentro del día.",
      "Para asignar necesitas al menos un ejercicio, clientes vinculados y una vigencia entre 1 y 52 semanas. Finalizar y asignar activa la rutina.",
      "Al volver a asignar, conserva seleccionados todos los clientes que deban mantener la rutina; los desmarcados pierden esa asignación.",
    ],
  },
  {
    match: /^\/trainer\/routines$/,
    title: "Administrar rutinas",
    items: [
      "Nueva crea una rutina desde cero.",
      "Borrador indica que aún está en preparación.",
      "Activa permite que los clientes con una asignación vigente consulten la rutina.",
      "Abre una rutina para agregar ejercicios, técnicas avanzadas y clientes.",
    ],
  },
  {
    match: /^\/trainer\/dashboard$/,
    title: "Panel del entrenador",
    items: [
      "Genera un código y compártelo solamente con tus clientes.",
      "El código vence después de 24 horas.",
      "Regenerar el código desactiva inmediatamente el anterior.",
      "Los clientes vinculados aparecerán en la lista inferior.",
      "Pulsa el código para copiarlo. La vinculación la completa el cliente desde su inicio.",
      "Administrar rutinas, Actividad de clientes y Progreso de clientes abren las herramientas de seguimiento.",
    ],
  },
  {
    match: /^\/trainer\/workouts\/\d+$/,
    title: "Detalle de actividad",
    items: [
      "Aquí revisas lo que registró el cliente durante un entrenamiento.",
      "Las biseries y superseries muestran datos del ejercicio principal y del combinado.",
      "Los drop sets muestran cada bajada con sus repeticiones y peso.",
      "Selecciona una imagen disponible para ampliarla. Los registros se consultan aquí; los carga el cliente en su entrenamiento.",
      "Eliminar del historial solicita confirmación y borra toda esa sesión. La eliminación no se puede deshacer.",
    ],
  },
  {
    match: /^\/trainer\/workouts$/,
    title: "Actividad de clientes",
    items: [
      "Consulta los entrenamientos iniciados o completados por tus clientes.",
      "Abre una actividad para revisar series, repeticiones, pesos y notas.",
      "En progreso identifica sesiones sin finalizar; Completado indica que el cliente finalizó todos los ejercicios.",
    ],
  },
  {
    match: /^\/trainer\/progress\/\d+$/,
    title: "Progreso del cliente",
    items: [
      "Entrenamientos totales cuenta todas las sesiones finalizadas del cliente; Última sesión muestra la más reciente.",
      "Peso máximo muestra la mayor carga registrada en el ejercicio principal de una sesión finalizada, expresada en libras.",
      "Actividad semanal cuenta las sesiones finalizadas de la semana actual, de lunes a domingo, según su fecha de finalización.",
      "Progreso por ejercicio muestra el historial de cargas registradas. Las sesiones de semanas anteriores siguen disponibles en Actividad de clientes.",
    ],
  },
  {
    match: /^\/trainer\/progress$/,
    title: "Progreso de clientes",
    items: [
      "Selecciona un cliente vinculado para ver sus entrenamientos totales, peso máximo, última sesión y actividad de la semana actual.",
      "Los reportes usan solo entrenamientos completados.",
      "En esta lista, Volumen lb resume series × repeticiones × peso registrado en los ejercicios principales de sesiones completadas.",
      "Si un cliente aún no registra pesos, su progreso aparecerá limitado.",
    ],
  },
  {
    match: /^\/trainer\/notifications$/,
    title: "Notificaciones",
    items: [
      "Aquí aparecen las asignaciones que vencen mañana, vencen hoy o ya vencieron y siguen pendientes de una decisión.",
      "Extender permite renovar la vigencia entre 1 y 52 semanas. Si ya venció, la extensión se cuenta desde hoy.",
      "Retirar rutina archiva la asignación y deja de mostrarla entre las rutinas vigentes del cliente.",
      "Las rutinas vencidas no están disponibles para entrenar hasta que extiendas su vigencia.",
    ],
  },
  {
    match: /^\/client\/workouts\/\d+$/,
    title: "Registrar entrenamiento",
    items: [
      "Completa series, repeticiones y peso utilizado para cada ejercicio.",
      "En biseries y superseries registra el ejercicio principal y el combinado.",
      "En drop set registra la carga inicial y cada bajada de peso indicada por tu entrenador, con sus repeticiones y peso.",
      "Selecciona una imagen disponible para ampliarla y consulta las indicaciones de la técnica.",
      "Marca como completado y pulsa Guardar ejercicio: marcar la casilla por sí solo no guarda los datos.",
      "Mientras la sesión siga en progreso, puedes desplegar un ejercicio completado, corregir sus datos y pulsar Actualizar ejercicio.",
      "Finalizar entrenamiento requiere que todos los ejercicios estén guardados como completados. Una sesión finalizada queda solo para consulta.",
    ],
  },
  {
    match: /^\/client\/workouts$/,
    title: "Historial",
    items: [
      "Aquí ves tus entrenamientos anteriores y sesiones en progreso.",
      "Completado indica que finalizaste toda la rutina de ese día.",
      "En progreso indica que todavía puedes seguir registrando ejercicios.",
      "Abre una sesión para continuarla o revisar sus registros. Aquí también se conservan los entrenamientos de semanas anteriores.",
    ],
  },
  {
    match: /^\/client\/routines\/\d+$/,
    title: "Detalle de la rutina",
    items: [
      "Completa los ejercicios en el orden mostrado.",
      "Las series y repeticiones aparecen junto al nombre del ejercicio.",
      "El descanso está expresado en segundos y el peso sugerido en libras.",
      "Las técnicas avanzadas aparecen debajo del ejercicio cuando aplican.",
      "Las imágenes disponibles del ejercicio principal y del combinado se pueden seleccionar para ampliarlas.",
      "Lee las notas de tu entrenador antes de comenzar cada ejercicio.",
      "Iniciar junto a un día abre su entrenamiento. Si ese día tiene una sesión en progreso, la retoma.",
    ],
  },
  {
    match: /^\/client\/routines$/,
    title: "Mis rutinas",
    items: [
      "Aquí aparecen las rutinas activas cuya asignación sigue vigente. Las vencidas o retiradas no se muestran.",
      "Selecciona una tarjeta para consultar ejercicios e instrucciones.",
      "Desde Historial puedes continuar sesiones en progreso o consultar entrenamientos anteriores.",
      "Si no aparece ninguna rutina, consulta a tu entrenador para que revise la asignación y su vigencia.",
    ],
  },
  {
    match: /^\/client\/dashboard$/,
    title: "Panel del cliente",
    items: [
      "Usa el código de seis caracteres que te compartió tu entrenador.",
      "Los códigos vencen después de 24 horas.",
      "Una vez vinculado, podrás consultar los datos de contacto y tus rutinas.",
      "Cada cliente puede estar vinculado con un solo entrenador.",
      "Entrenamiento de hoy muestra los ejercicios programados para el día actual en tus rutinas vigentes. Sin ejercicios programados aparece Día de descanso.",
      "Comenzar entrenamiento inicia una sesión; Continuar entrenamiento retoma la pendiente y Ver entrenamiento permite consultar la completada hoy.",
      "Ver mis rutinas abre tus planes, el historial y el acceso a tu progreso.",
    ],
  },
  {
    match: /^\/client\/progress$/,
    title: "Mi progreso",
    items: [
      "Entrenamientos totales cuenta todas tus sesiones finalizadas. Última sesión muestra cuándo finalizaste la más reciente.",
      "Peso máximo muestra la mayor carga registrada en el ejercicio principal de una sesión finalizada, en libras.",
      "Actividad semanal muestra solo la semana actual, de lunes a domingo, y cuenta las sesiones según el día en que las finalizaste.",
      "Progreso por ejercicio muestra tus cargas a lo largo del tiempo y se actualiza al finalizar entrenamientos.",
      "Para consultar sesiones de semanas anteriores, abre Historial desde Mis rutinas.",
    ],
  },
  {
    match: /^\/client\/notifications$/,
    title: "Notificaciones",
    items: [
      "Consulta las rutinas que te ha asignado el entrenador, su fecha de asignación y su vigencia.",
      "Ver mis rutinas abre tus asignaciones vigentes. Una notificación anterior no garantiza que la rutina siga disponible.",
      "Si una rutina venció o fue retirada, consulta al entrenador para revisar su asignación.",
    ],
  },
  {
    match: /^\/admin\/dashboard$/,
    title: "Panel administrativo",
    items: [
      "Clientes activos y Entrenadores activos cuentan las cuentas de cada rol que no están bloqueadas.",
      "Abrir usuarios permite buscar, filtrar, consultar, editar, bloquear y reactivar clientes o entrenadores.",
      "Mi perfil permite actualizar tus datos y cambiar tu contraseña. Cerrar sesión está en el encabezado.",
    ],
  },
]

function currentHelp(path) {
  return helpByPath.find((entry) => entry.match.test(path)) || {
    title: "Ayuda de HeavyT",
    items: [
      "Usa el menú lateral para moverte entre inicio, rutinas, progreso, notificaciones y perfil.",
      "En pantallas pequeñas, la navegación principal aparece en la parte inferior.",
      "El botón de cerrar sesión está disponible en la parte superior.",
    ],
  }
}

export default function HelpPopover() {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const titleId = useId()
  const path = usePage().url.split(/[?#]/)[0].replace(/\/$/, "") || "/"
  const help = currentHelp(path)

  useEffect(() => setOpen(false), [path])

  useEffect(() => {
    if (open) dialog.current?.showModal()
    else dialog.current?.close()
  }, [open])

  return (
    <>
      <button
        aria-label="Abrir instrucciones"
        aria-haspopup="dialog"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e5253b] bg-[#25282e] text-sm font-black text-white transition-colors hover:border-[#c91f33] hover:bg-[#c91f33] focus-visible:outline-2 focus-visible:outline-white"
        title="Ayuda de esta pantalla"
        type="button"
        onClick={() => setOpen(true)}
      >
        <i aria-hidden="true" className="bi bi-question-lg" />
      </button>

      <dialog
        aria-labelledby={titleId}
        className="m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-lg border border-[#3b4049] bg-[#1c1f25] p-5 text-left text-[#f6f7fb] shadow-2xl backdrop:bg-black/70"
        onCancel={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false) }}
        onClose={() => setOpen(false)}
        ref={dialog}
      >
        {open && <>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="m-0 text-lg font-extrabold uppercase" id={titleId}>{help.title}</h2>
            <button aria-label="Cerrar instrucciones" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#4b5059] bg-transparent text-white transition-colors hover:border-[#c91f33] hover:bg-[#c91f33]" title="Cerrar ayuda" type="button" onClick={() => setOpen(false)}><i aria-hidden="true" className="bi bi-x-lg" /></button>
          </div>
          <ul className="m-0 grid gap-3 pl-5 text-sm leading-6 text-[#d5d8de]">
            {help.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <button className="mt-5 h-10 w-full rounded-lg border-0 bg-[#e5253b] text-sm font-extrabold text-white transition-colors hover:bg-[#c91f33]" type="button" onClick={() => setOpen(false)}>Entendido</button>
        </>}
      </dialog>
    </>
  )
}
