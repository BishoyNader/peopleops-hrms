"use client";
/* Recruitment candidate kanban — drag & drop via dnd kit (MIT).
   Cards can be dragged between stage columns with pointer or keyboard
   (focus the ⠿ handle, Space to pick up, arrow keys to move, Space to drop).
   The ← / → buttons remain as a non-drag alternative. Dropping calls
   onMove/onReorder, which persist through the demo mutation flow in page.tsx. */
import { useState } from "react";
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners,
  useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "motion/react";
import type { Row } from "@/lib/seed";

const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();

type KanbanProps = {
  stages: string[];
  candidates: Row[]; // visible (search-filtered) candidates
  counts: Record<string, number>; // unfiltered count per stage, for column pills
  onMove: (candidate: Row, stage: string) => void;
  onReorder: (activeId: string, overId: string) => void;
  onStep: (candidate: Row, dir: number) => void;
  onEdit: (candidate: Row) => void;
};

function CardBody({ c, onStep, onEdit, handle }: {
  c: Row;
  onStep?: (c: Row, dir: number) => void;
  onEdit?: (c: Row) => void;
  handle?: React.ReactNode;
}) {
  return (
    <>
      <div className="kcardhead">
        <span className="person">
          <span className="avatar">{initials(c.name)}</span>
          <span><b>{c.name}</b><span>{c.job}</span></span>
        </span>
        {handle}
      </div>
      <p>{c.source} · {c.email}</p>
      <div className="bar"><i style={{ width: c.score + "%" }} /></div>
      <div className="row">
        <span className="pill gold">Score {c.score}</span>
        {onStep && onEdit && (
          <span>
            <button className="btn sm" aria-label={`Move ${c.name} to previous stage`} onClick={() => onStep(c, -1)}>←</button>{" "}
            <button className="btn sm" aria-label={`Move ${c.name} to next stage`} onClick={() => onStep(c, 1)}>→</button>{" "}
            <button className="btn sm" onClick={() => onEdit(c)}>Edit</button>
          </span>
        )}
      </div>
    </>
  );
}

function SortableCard({ c, onStep, onEdit }: { c: Row; onStep: KanbanProps["onStep"]; onEdit: KanbanProps["onEdit"] }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: c.id,
    data: { stage: c.stage },
  });
  return (
    <div
      ref={setNodeRef}
      className={`kcard${isDragging ? " dragging" : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <CardBody
        c={c}
        onStep={onStep}
        onEdit={onEdit}
        handle={
          <button
            type="button"
            className="draghandle"
            aria-label={`Drag ${c.name} to another stage. Press Space to pick up, arrow keys to move, Space to drop.`}
            {...attributes}
            {...listeners}
          >
            ⠿
          </button>
        }
      />
    </div>
  );
}

function Column({ stage, count, children }: { stage: string; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `stage:${stage}`, data: { stage } });
  return (
    <div ref={setNodeRef} className={`kcol${isOver ? " over" : ""}`} aria-label={`${stage} column`}>
      <h4>{stage}<span className="pill">{count}</span></h4>
      {children}
    </div>
  );
}

export default function CandidateKanban({ stages, candidates, counts, onMove, onReorder, onStep, onEdit }: KanbanProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    // Small activation distance so the ← / → / Edit buttons stay clickable.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const active = candidates.find((c) => c.id === activeId) || null;

  const stageOf = (id: string): string | undefined =>
    id.startsWith("stage:") ? id.slice(6) : candidates.find((c) => c.id === id)?.stage;

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active: a, over } = e;
    if (!over) return;
    const candidate = candidates.find((c) => c.id === a.id);
    if (!candidate) return;
    const targetStage = stageOf(String(over.id));
    if (!targetStage) return;
    if (targetStage !== candidate.stage) onMove(candidate, targetStage);
    else if (over.id !== a.id && !String(over.id).startsWith("stage:")) onReorder(String(a.id), String(over.id));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="kanban">
        {stages.map((s) => {
          const inStage = candidates.filter((c) => c.stage === s);
          return (
            <Column key={s} stage={s} count={counts[s] ?? inStage.length}>
              <SortableContext items={inStage.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                {inStage.map((c) => <SortableCard key={c.id} c={c} onStep={onStep} onEdit={onEdit} />)}
              </SortableContext>
              {inStage.length === 0 && <div className="kempty">Drop candidates here</div>}
            </Column>
          );
        })}
      </div>
      <DragOverlay>
        {active ? (
          <motion.div
            className="kcard overlay"
            initial={{ scale: 1, rotate: 0 }}
            animate={{ scale: 1.03, rotate: -1 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <CardBody c={active} />
          </motion.div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
