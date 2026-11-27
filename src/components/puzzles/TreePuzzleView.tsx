import { useLayoutEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { checkTree } from '../../lib/puzzles';
import type { TreePuzzle } from '../../types';

interface Props {
  puzzle: TreePuzzle;
  onSolved: () => void;
}

const NODE_W = 142;
const NODE_H = 98;
const GAP_X = 17;
const GAP_Y = 88;
const LABEL_GUTTER = 120;
const PAD_Y = 58;

/**
 * Árbol vertical: `generation` es la fila (0 arriba) y `row` la columna.
 */
export function TreePuzzleView({ puzzle, onSolved }: Props) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, boolean> | null>(null);
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollOffset = useRef({ x: 0, y: 0 });
  const wasExpanded = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    if (expanded || wasExpanded.current) {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollOffset.current.x;
        scrollRef.current.scrollTop = scrollOffset.current.y;
      }
      toggleRef.current?.focus({ preventScroll: true });
    }
    wasExpanded.current = expanded;
  }, [expanded]);

  const toggleExpanded = () => {
    scrollOffset.current = { x: scrollRef.current?.scrollLeft ?? 0, y: scrollRef.current?.scrollTop ?? 0 };
    setExpanded(!expanded);
  };

  const layout = useMemo(() => {
    const gens = puzzle.nodes.map((n) => n.generation);
    const rows = puzzle.nodes.map((n) => n.row);
    const maxGen = Math.max(0, ...gens);
    const maxRow = Math.max(0, ...rows);
    const width = LABEL_GUTTER + 24 + (maxRow + 1) * NODE_W + maxRow * GAP_X;
    const height = PAD_Y + (maxGen + 1) * NODE_H + maxGen * GAP_Y + 20;
    const pos = new Map(
      puzzle.nodes.map((n) => {
        const x = LABEL_GUTTER + n.row * (NODE_W + GAP_X);
        const y = PAD_Y + n.generation * (NODE_H + GAP_Y);
        return [
          n.id,
          {
            x,
            y,
            cx: x + NODE_W / 2,
            top: y,
            bottom: y + NODE_H,
          },
        ];
      }),
    );
    return { width, height, pos };
  }, [puzzle.nodes]);

  const lines = useMemo(() => {
    return puzzle.families.map((family) => {
      const parents = family.parents
        .map((id) => layout.pos.get(id))
        .filter((parent) => parent !== undefined);
      const children = family.children
        .map((id) => layout.pos.get(id))
        .filter((child) => child !== undefined);
      if (!parents.length || !children.length) return '';

      const parentBottom = Math.max(...parents.map((p) => p.bottom));
      const childTop = Math.min(...children.map((c) => c.top));
      const midY = parentBottom + (childTop - parentBottom) * 0.55;
      const left = Math.min(...parents.map((p) => p.cx));
      const right = Math.max(...parents.map((p) => p.cx));
      const center = (left + right) / 2;
      const unionY = parents.length === 1 ? parentBottom : parentBottom + 16;
      const childrenX = children.map((c) => c.cx);
      return [
        ...parents.map((p) => `M${p.cx} ${p.bottom}V${unionY}`),
        `M${left} ${unionY}H${right}`,
        `M${center} ${unionY}V${midY}`,
        `M${Math.min(center, ...childrenX)} ${midY}H${Math.max(center, ...childrenX)}`,
        ...children.map((c) => `M${c.cx} ${midY}V${c.top}`),
      ].join(' ');
    });
  }, [puzzle.families, layout.pos]);

  const filled = puzzle.nodes.every((n) => (inputs[n.id] ?? '').trim() !== '');
  const correct = results ? puzzle.nodes.filter((n) => results[n.id]).length : 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = checkTree(puzzle, inputs);
    if (puzzle.nodes.every((n) => next[n.id])) {
      onSolved();
      return;
    }
    setResults(next);
  };

  const change = (id: string, value: string) => {
    setInputs((prev) => ({ ...prev, [id]: value }));
    setResults((prev) => {
      if (!prev) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const board = (
    <form className="puzzle tree-board" onSubmit={submit}>
      <div className="tree-toolbar">
        <p className="puzzle-prompt">{puzzle.prompt}</p>
        <button type="button" ref={toggleRef} className="btn" onClick={toggleExpanded}>
          {expanded ? 'Salir de pantalla completa' : 'Pantalla completa'}
        </button>
      </div>

      <div className="tree-scroll" ref={scrollRef} role="region" aria-label="Lienzo del árbol genealógico" tabIndex={0}>
        <div className="tree-canvas tree-vertical" style={{ width: layout.width, height: layout.height }}>
          <svg className="tree-lines" width={layout.width} height={layout.height} aria-hidden="true">
            {lines.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </svg>

          {puzzle.generationLabels?.map((label, i) =>
            label ? (
              <div
                key={i}
                className="tree-gen-banner"
                style={{ top: PAD_Y + i * (NODE_H + GAP_Y) - 32 }}
              >
                {label}
              </div>
            ) : null,
          )}

          {puzzle.nodes.map((node) => {
            const p = layout.pos.get(node.id);
            if (!p) return null;
            const checked = results?.[node.id];
            const state = checked === true ? 'is-ok' : checked === false ? 'is-bad' : '';
            return (
              <label
                key={node.id}
                className={`tree-node ${state}`}
                style={{ left: p.x, top: p.y, width: NODE_W, height: NODE_H }}
              >
                <span className="tree-node-label">{node.label}</span>
                <input
                  type="text"
                  value={inputs[node.id] ?? ''}
                  onChange={(e) => change(node.id, e.target.value)}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  aria-label={`Nombre de: ${node.label}`}
                  data-node-id={node.id}
                  aria-invalid={state === 'is-bad'}
                  placeholder="Nombre"
                />
                <span className="tree-node-mark" aria-hidden="true">
                  {state === 'is-ok' ? '✓' : state === 'is-bad' ? '✗' : ''}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="tree-toolbar tree-actions">
        <button type="submit" className="btn btn-primary" disabled={!filled}>Comprobar</button>
        <p className="feedback" role="status">
          {results ? `${correct} de ${puzzle.nodes.length} correctos. Corrige los marcados con ✗.` : ''}
        </p>
      </div>
    </form>
  );

  return expanded ? createPortal(
    <dialog
      className="tree-dialog"
      ref={dialogRef}
      aria-label="Árbol genealógico a pantalla completa"
      onCancel={(event) => { event.preventDefault(); toggleExpanded(); }}
    >
      {board}
    </dialog>,
    document.body,
  ) : board;
}
