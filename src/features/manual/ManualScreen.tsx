import { Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { SymbolGlyph } from "../../components/SymbolGlyph.tsx";
import { BackButton, MuteButton } from "../../components/Chrome.tsx";
import { bombFromCode, missionBrief } from "../../engine/generate.ts";
import { STRIP_DIGITS, rulesForButton } from "../../engine/modules/button.ts";
import { codeSteps } from "../../engine/modules/code.ts";
import { LIGHT_TABLE } from "../../engine/modules/lights.ts";
import { MAZE_COUNT } from "../../engine/modules/maze.ts";
import { MEMORY_RULES, describeMemoryAction } from "../../engine/modules/memory.ts";
import { SWITCH_RULES } from "../../engine/modules/switches.ts";
import { SYMBOL_COLUMNS, SYMBOL_NAMES } from "../../engine/modules/symbols.ts";
import { WIRE_RULES } from "../../engine/modules/wires.ts";
import {
  COLOR_NAMES,
  DIFFICULTY_INFO,
  LIGHT_COLORS,
  MODULE_INFO,
  STRIP_COLORS,
  type MissionBrief,
} from "../../engine/types.ts";
import { cn } from "../../utils/cn.ts";
import { MazeDiagram } from "./MazeDiagram.tsx";

const NAV = [
  { id: "uso", label: "Uso", words: "como jugar codigo partida roles dificultad" },
  { id: "carcasa", label: "Carcasa", words: "serial baterias indicadores puertos errores reloj" },
  { id: "wires", label: "Cables", words: "cables cortar colores" },
  { id: "button", label: "Botón", words: "boton pulsar sostener franja" },
  { id: "symbols", label: "Símbolos", words: "simbolos columnas orden" },
  { id: "lights", label: "Luces", words: "luces secuencia vocal errores" },
  { id: "code", label: "Código", words: "codigo lectura marca sello digitos" },
  { id: "switches", label: "Interruptores", words: "interruptores arriba abajo" },
  { id: "memory", label: "Memoria", words: "memoria etapas pantalla" },
  { id: "maze", label: "Laberinto", words: "laberinto mapa circulos ruta" },
];

function fold(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function ManualScreen({ code, onBack }: { code: string | null; onBack: () => void }) {
  const [search, setSearch] = useState("");
  const loaded = useMemo(() => (code ? bombFromCode(code) : null), [code]);
  const brief = loaded?.ok ? missionBrief(loaded.bomb) : null;
  const query = fold(search);
  const present = new Set(brief?.modules.map((module) => module.type) ?? []);

  if (loaded && !loaded.ok) {
    return (
      <div className="paper-sheet min-h-dvh px-6 py-10 text-ink">
        <p>{loaded.error}</p>
        <button type="button" onClick={onBack} className="mt-6 font-condensed tracking-[0.14em] uppercase">Volver</button>
      </div>
    );
  }

  return (
    <div className="paper-sheet min-h-dvh text-ink">
      <div className="mx-auto grid max-w-6xl md:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="border-b border-[#c9bfae] bg-[#efe7d6] p-4 md:sticky md:top-0 md:h-dvh md:overflow-y-auto md:border-r md:border-b-0">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-condensed text-xs tracking-[0.28em] text-stamp">MANUAL DE CAMPO</p>
              <p className="font-serif text-2xl leading-tight">HQ-7 · rev. 1</p>
            </div>
            <MuteButton tone="paper" />
          </div>
          <label className="mt-4 flex items-center gap-2 border border-[#c9bfae] bg-paper px-2">
            <Search size={16} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar regla"
              className="w-full bg-transparent py-2 outline-none"
            />
          </label>
          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className={cn(
                  "shrink-0 px-2 py-1 text-left font-condensed tracking-[0.08em]",
                  present.has(item.id as keyof typeof MODULE_INFO) ? "text-stamp" : "text-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
          {brief ? <MissionCard brief={brief} /> : <p className="mt-4 text-sm leading-6 text-ink-soft">Sin partida cargada. Aquí están todas las dificultades.</p>}
          <div className="mt-4">
            <BackButton onClick={onBack} tone="paper" />
          </div>
        </aside>
        <main className="px-5 py-8 md:px-10 md:py-10">
          <p className="font-condensed text-xs tracking-[0.28em] text-stamp">DOCUMENTO DE DESACTIVACIÓN</p>
          <h1 className="mt-2 max-w-xl font-serif text-5xl leading-none">Manual para quien no ve la bomba</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8">Las reglas están todas. Las respuestas, no. Quien tiene el aparato dicta lo que ve. Tú dices qué hacer.</p>

          <Chapter id="uso" title="Cómo se usa" hidden={!includes(query, "uso jugar codigo partida roles dificultad")}>
            <p>El identificador se ve así: HQR1-N-7K3M-QP2. HQR1 es la revisión de este manual. La letra es la dificultad: F fácil, N normal, X experto. El resto es la semilla. Con ese código los dos reconstruyen la misma partida, aunque estén en computadoras distintas. No tienen que esperar a que el otro entre.</p>
            <p>No mires la pantalla del aparato. Si lo haces, el juego se acaba en serio, aunque la bomba sea de mentira.</p>
            <p>Un error enciende una lámpara roja junto al reloj. En fácil detona la cuarta. En normal, la tercera. En experto, la segunda. Si el tiempo llega a cero, también detona. Pueden reintentar el mismo código: la bomba no cambia.</p>
          </Chapter>

          <Chapter id="carcasa" title="La carcasa" hidden={!includes(query, "carcasa serial baterias indicadores puertos errores reloj")}>
            <p>Arriba del aparato hay un reloj en minutos y segundos, las lámparas de error y un panel con cuatro datos. Pídelos antes de resolver cualquier módulo que los mencione.</p>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong>Serial.</strong> Seis caracteres. Importa si tiene vocal (A, E, I, O, U) y si el último dígito es par o impar.</li>
              <li><strong>Baterías.</strong> El número grande. Cero es par.</li>
              <li><strong>Indicadores.</strong> Cada uno tiene una sigla y una lámpara. Solo cuenta como encendido si la lámpara está prendida. Si la sigla no está, no existe.</li>
              <li><strong>Puertos.</strong> Solo los que aparecen escritos. Para el código importa si hay un RJ45.</li>
            </ul>
            <Ask>Serial completo, cantidad de baterías, cada indicador con su lámpara, lista de puertos y cuántos errores van.</Ask>
          </Chapter>

          <Chapter id="wires" title="Cables" hidden={!includes(query, "cables cortar colores")}>
            <p>Se leen de izquierda a derecha. Usa la lista de esa cantidad y quédate con la primera regla que se cumpla. En fácil hay 3 o 4 cables. En normal, de 3 a 5. En experto, de 4 a 6. Las reglas son las mismas.</p>
            <Ask>Color de cada cable, de izquierda a derecha, y el último dígito del serial.</Ask>
            {([3, 4, 5, 6] as const).map((count) => (
              <div key={count}>
                <h3 className="font-condensed text-2xl">{count} cables</h3>
                <ol className="mt-2 list-decimal space-y-1 pl-5">
                  {WIRE_RULES[count].map((rule) => <li key={rule.text}>{rule.text}</li>)}
                </ol>
              </div>
            ))}
            <p className="text-[15px] text-ink-soft">Ejemplo, no es su bomba: azul, azul, negro. No hay rojos, así que se corta el segundo.</p>
          </Chapter>

          <Chapter id="button" title="Botón" hidden={!includes(query, "boton pulsar sostener franja")}>
            <p>Hay dos acciones. Un toque corto es pulsar y soltar enseguida. Mantener es dejarlo apretado hasta que el reloj muestre un dígito, en cualquier posición. La franja de color solo se ve mientras está apretado. Usa la primera regla que se cumpla.</p>
            <Ask>Color del botón, la palabra, cantidad de baterías y, si hace falta, si CAR o FRK están encendidos. Si hay que mantenerlo, el color de la franja y el reloj.</Ask>
            <Variant title="Fácil" mode={modeFor(brief, brief?.difficulty === "easy")}>
              <ol className="list-decimal space-y-1 pl-5">
                {rulesForButton("simple").map((rule) => <li key={rule.text}>{rule.text}</li>)}
              </ol>
            </Variant>
            <Variant title="Normal y experto" mode={modeFor(brief, brief?.difficulty === "normal" || brief?.difficulty === "expert")}>
              <ol className="list-decimal space-y-1 pl-5">
                {rulesForButton("standard").map((rule) => <li key={rule.text}>{rule.text}</li>)}
              </ol>
            </Variant>
            <table className="manual-table">
              <thead>
                <tr><th>Franja</th><th>Suelta cuando aparezca</th></tr>
              </thead>
              <tbody>
                {STRIP_COLORS.map((color) => (
                  <tr key={color}><td>{COLOR_NAMES[color]}</td><td>un {STRIP_DIGITS[color]}</td></tr>
                ))}
              </tbody>
            </table>
          </Chapter>

          <Chapter id="symbols" title="Símbolos" hidden={!includes(query, "simbolos columnas orden")}>
            <p>En el módulo hay cuatro símbolos, con su nombre debajo. Busca la primera columna, de izquierda a derecha, que contenga los cuatro. Púlsalos de arriba hacia abajo, en el orden de esa columna. Un símbolo suelto puede estar en varias columnas: mandan los cuatro juntos.</p>
            <Ask>Los cuatro nombres, como aparezcan. El orden en que están puestos no es el orden de pulsación.</Ask>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {SYMBOL_COLUMNS.map((column, index) => (
                <div key={index} className="border border-[#c9bfae] p-3">
                  <p className="font-condensed tracking-[0.14em]">Columna {index + 1}</p>
                  <ol className="mt-2 space-y-2">
                    {column.map((symbol, place) => (
                      <li key={symbol} className="flex items-center gap-3">
                        <span className="w-4 font-mono text-sm">{place + 1}</span>
                        <SymbolGlyph id={symbol} className="h-8 w-8" />
                        <span>{SYMBOL_NAMES[symbol]}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </Chapter>

          <Chapter id="lights" title="Secuencia de luces" hidden={!includes(query, "luces secuencia vocal errores")}>
            <p>La luz parpadea una secuencia que va creciendo. En fácil son 3 pasos, en normal 4 y en experto 5. No se pulsa el color que se vio: se pulsa el color de la tabla. La tabla cambia con las vocales del serial y con los errores que lleve el aparato en ese momento, vengan de donde vengan.</p>
            <Ask>La secuencia de colores, si el serial tiene vocal, y cuántas lámparas de error están encendidas.</Ask>
            <LightTable title="El serial tiene una vocal" rows={LIGHT_TABLE.vowel} />
            <LightTable title="El serial no tiene vocales" rows={LIGHT_TABLE.consonant} />
          </Chapter>

          <Chapter id="code" title="Código numérico" hidden={!includes(query, "codigo lectura marca sello digitos")}>
            <p>El módulo muestra una lectura de cuatro dígitos, una marca de color y un sello. Esa lectura no es el código. Cópiala y recorre los pasos en orden. Si la condición no se cumple, sáltalo. Los dígitos que pasan de 9 vuelven a 0, y el 0 al restar 1 queda en 9.</p>
            <Ask>Los cuatro dígitos, el color de la marca, la letra del sello, el serial, las baterías, si hay algún indicador encendido y si existe un puerto RJ45.</Ask>
            <Variant title="Fácil" mode={modeFor(brief, brief?.difficulty === "easy")}>
              <p>El sello solo puede ser A o B. No se usa el paso de las baterías ni el de invertir.</p>
              <Steps complexity="simple" />
            </Variant>
            <Variant title="Normal" mode={modeFor(brief, brief?.difficulty === "normal")}>
              <p>El sello puede ser A, B, C o D. Después de la marca y el sello se aplica el paso de las baterías. No se invierte.</p>
              <Steps complexity="standard" />
            </Variant>
            <Variant title="Experto" mode={modeFor(brief, brief?.difficulty === "expert")}>
              <p>Igual que normal, y al final puede invertirse.</p>
              <Steps complexity="advanced" />
            </Variant>
          </Chapter>

          <Chapter id="switches" title="Interruptores" hidden={!includes(query, "interruptores arriba abajo")}>
            <p>Se numeran de izquierda a derecha, empezando en 1. Cada uno queda ARRIBA solo si su regla se cumple. Si no, ABAJO. Algunas reglas miran cómo quedaron los anteriores, así que se resuelven en orden. Si el módulo tiene menos interruptores, ignora las reglas que sobran. En fácil hay 4 o 5. En normal, 6 o 7. En experto, 8.</p>
            <Ask>Cuántos interruptores hay, y los datos de la carcasa. No hace falta dictar en qué posición están ahora.</Ask>
            <ol className="list-decimal space-y-2 pl-5">
              {SWITCH_RULES.map((rule) => <li key={rule.text}>{rule.text}</li>)}
            </ol>
          </Chapter>

          <Chapter id="memory" title="Memoria" hidden={!includes(query, "memoria etapas pantalla")}>
            <p>Cada etapa muestra un número grande y cuatro botones, en las posiciones 1 a 4 de izquierda a derecha. Las etiquetas de los botones son 1, 2, 3 y 4, desordenadas. Fácil tiene 3 etapas, normal 4 y experto 5. Si se equivocan, vuelven a la etapa 1 y el aparato borra lo ya pulsado.</p>
            <Ask>En cada etapa: el número de la pantalla y las cuatro etiquetas, de izquierda a derecha. Anota también qué etiqueta pulsaron y en qué posición.</Ask>
            {MEMORY_RULES.map((stage, stageIndex) => (
              <div key={stageIndex}>
                <h3 className="font-condensed text-2xl">Etapa {stageIndex + 1}</h3>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {stage.map((action, display) => (
                    <li key={display}>Si la pantalla muestra {display + 1}, {describeMemoryAction(action)}.</li>
                  ))}
                </ul>
              </div>
            ))}
            <Logbook />
          </Chapter>

          <Chapter id="maze" title="Laberinto" hidden={!includes(query, "laberinto mapa circulos ruta")}>
            <p>El aparato no muestra las paredes. Muestra la casilla actual, la meta y dos círculos. Las columnas son A–F y las filas van de 1 a 6. Busca el único mapa cuyos círculos coinciden con los dos que te dicten. Desde la casilla actual, di arriba, abajo, izquierda o derecha. Chocar es un error y la pieza no se mueve.</p>
            <Ask>La casilla donde están, la casilla de la meta y las dos casillas con círculo.</Ask>
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: MAZE_COUNT }, (_, index) => <MazeDiagram key={index} index={index} />)}
            </div>
          </Chapter>
          {query && NAV.every((item) => !includes(query, `${item.label} ${item.words}`)) ? (
            <p>Nada en el manual con esa palabra.</p>
          ) : null}
        </main>
      </div>
    </div>
  );
}

function includes(query: string, text: string): boolean {
  return query.length === 0 || fold(text).includes(query);
}

function modeFor(brief: MissionBrief | null, current: boolean): "open" | "current" | "extra" {
  if (!brief) return "open";
  return current ? "current" : "extra";
}

function Chapter({ id, title, hidden, children }: { id: string; title: string; hidden: boolean; children: ReactNode }) {
  if (hidden) return null;
  return (
    <section id={id} className="mt-14 scroll-mt-6">
      <h2 className="font-serif text-4xl">{title}</h2>
      <div className="mt-4 max-w-3xl space-y-4">{children}</div>
    </section>
  );
}

function Ask({ children }: { children: ReactNode }) {
  return (
    <div className="border-l-4 border-stamp bg-[#f4eee2] px-4 py-3 text-[15px] leading-6">
      <p className="font-condensed tracking-[0.16em] text-stamp">PIDE ESTOS DATOS</p>
      <p className="mt-1">{children}</p>
    </div>
  );
}

function Variant({ title, mode, children }: { title: string; mode: "open" | "current" | "extra"; children: ReactNode }) {
  if (mode === "extra") {
    return (
      <details className="border border-[#c9bfae] px-4 py-3">
        <summary className="cursor-pointer font-condensed tracking-[0.12em] uppercase">{title}</summary>
        <div className="mt-3 space-y-3">{children}</div>
      </details>
    );
  }
  return (
    <div className={cn("space-y-3 border px-4 py-3", mode === "current" ? "border-stamp bg-[#f7f1e5]" : "border-[#c9bfae]")}>
      <p className="font-condensed tracking-[0.14em] uppercase">{mode === "current" ? `Esta partida · ${title}` : title}</p>
      {children}
    </div>
  );
}

function Steps({ complexity }: { complexity: "simple" | "standard" | "advanced" }) {
  return (
    <ol className="list-decimal space-y-1 pl-5">
      {codeSteps(complexity).map((step) => <li key={step.text}>{step.text}</li>)}
    </ol>
  );
}

function LightTable({ title, rows }: { title: string; rows: typeof LIGHT_TABLE.vowel }) {
  return (
    <div>
      <h3 className="mb-2 font-condensed text-2xl">{title}</h3>
      <table className="manual-table">
        <thead>
          <tr>
            <th>Parpadea</th>
            <th>0 errores</th>
            <th>1 error</th>
            <th>2 o más</th>
          </tr>
        </thead>
        <tbody>
          {LIGHT_COLORS.map((color) => (
            <tr key={color}>
              <td>{COLOR_NAMES[color]}</td>
              {rows.map((row, index) => <td key={index}>{COLOR_NAMES[row[color]]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MissionCard({ brief }: { brief: MissionBrief }) {
  const info = DIFFICULTY_INFO[brief.difficulty];
  return (
    <div className="mt-4 border border-stamp bg-[#f7f1e5] p-3">
      <p className="font-condensed text-xs tracking-[0.18em] text-stamp">PARTIDA</p>
      <p className="mt-1 font-mono text-sm">{brief.code}</p>
      <p className="mt-2 text-sm leading-5">
        {info.label}. {info.timeLimit / 60} min. Detona al error {brief.maxStrikes}.
      </p>
      <ol className="mt-2 list-decimal pl-4 text-sm">
        {brief.modules.map((module) => <li key={module.id}>{MODULE_INFO[module.type].title}</li>)}
      </ol>
      <p className="mt-2 text-xs leading-5 text-ink-soft">Solo dice qué módulos hay. No dice cómo están armados.</p>
    </div>
  );
}

function Logbook() {
  const [rows, setRows] = useState(() => Array.from({ length: 5 }, () => ({ screen: "", buttons: "", pressed: "" })));
  return (
    <div>
      <h3 className="font-condensed text-2xl">Bitácora</h3>
      <p className="text-sm text-ink-soft">Anótalo aquí si no quieren perder la cuenta. Esto no calcula la respuesta.</p>
      <div className="mt-2 overflow-x-auto">
        <table className="manual-table min-w-[520px]">
          <thead>
            <tr><th>Etapa</th><th>Pantalla</th><th>Botones</th><th>Pulsaron</th></tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td><LogInput value={row.screen} onChange={(screen) => update(index, { screen })} label={`Pantalla etapa ${index + 1}`} /></td>
                <td><LogInput value={row.buttons} onChange={(buttons) => update(index, { buttons })} label={`Botones etapa ${index + 1}`} /></td>
                <td><LogInput value={row.pressed} onChange={(pressed) => update(index, { pressed })} label={`Pulsaron etapa ${index + 1}`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  function update(index: number, patch: Partial<(typeof rows)[number]>) {
    setRows((current) => current.map((row, item) => (item === index ? { ...row, ...patch } : row)));
  }
}

function LogInput({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  return <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="w-full bg-transparent outline-none" />;
}
