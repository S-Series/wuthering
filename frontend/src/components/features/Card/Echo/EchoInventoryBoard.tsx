import React, { useMemo, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  pointerWithin,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import "./EchoInventoryBoard.css";
import { useCharacter } from "@/stores/characterDataStore";
import type { EchoRuntime } from "@/runtime/echo.runtime";
import { ECHO_CANDIDATES } from "@/datas/echos";
import { useAppStore, type LangType } from "@/stores/appStore";
import { locale } from "@/locales/locale";
import { setEchoDataIndexes } from "@/runtime/characterData.helpers";
import type { ScoreList } from "@/types/character.type";
import EchoInventoryItem, { type EchoInventoryItemData } from "./EchoInventoryItem";
import { echoIconUrl, poolEntryId, type EchoOcrPool } from "./Ocr/useEchoOcrPool";

// Slots reorder by nearest slot; an OCR result only lands on the slot under the pointer,
// so letting go of it anywhere else changes nothing.
const collisionDetection: CollisionDetection = args =>
  poolEntryId(args.active.id) ? pointerWithin(args) : closestCenter(args);

const createItems = (
  num: number,
  data: EchoRuntime[] | null,
  scores: ScoreList,
  lang: LangType
): EchoInventoryItemData[] => {
  const names = ECHO_CANDIDATES[lang];

  return Array.from({ length: 10 }, (_, index) => ({
    id: index,
    num: num,
    echoName: names.find(item => item.echoId === data?.[index].echoId)?.text ?? null,
    src: `${data?.[index].echoId}.webp`,
    cvScore: scores[index]?.[0] ?? 0,
    avScore: scores[index]?.[1] ?? 0,
  }));
};

const reOrderItems = (order: number[], items: EchoInventoryItemData[]) => {
  return order.map(id => items.find(v => v.id === id)!)
}

type EchoIndexTuple =
  [number, number, number, number, number,
    number, number, number, number, number];

function assertEchoIndexTuple(arr: number[]): asserts arr is EchoIndexTuple {
  if (arr.length !== 10) {
    throw new Error("Echo index must have length 10");
  }
}

type Props = {
  num: number;
  onClick?: React.Dispatch<React.SetStateAction<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9>>;
  ocrPanel?: ReactNode;
  /** OCR results that can be dragged onto a slot. The panel shows them; the board handles the drop. */
  pool?: EchoOcrPool;
}

export default function EchoInventoryBoard({ num, onClick, ocrPanel, pool }: Props) {
  const [draggedPoolId, setDraggedPoolId] = useState<string | null>(null);
  const draggedEntry = pool?.entries.find(entry => entry.id === draggedPoolId);
  const { lang } = useAppStore();
  const { characterData, equipmentScore, patchCharacterData } = useCharacter();
  const BASE_URL = import.meta.env.VITE_IMAGE_BASE;
  const items = useMemo(
    () => reOrderItems(
      characterData.echoDataIndex,
      createItems(num, characterData.echoData, equipmentScore, lang),
    ),
    [num, characterData.echoData, characterData.echoDataIndex, lang, equipmentScore],
  );

  const patchEchoDataIndexes = (nextIndexes: number[]) => {
    assertEchoIndexTuple(nextIndexes);

    patchCharacterData(
      setEchoDataIndexes(characterData, nextIndexes)
    );
  };

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedPoolId(null);

    const poolId = poolEntryId(active.id);
    if (poolId) {
      if (typeof over?.id === "number") {
        pool?.place(poolId, over.id as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9);
        onClick?.(over.id as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9);
      }
      return;
    }

    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);

    const nextItems = arrayMove(items, oldIndex, newIndex);
    const nextIndexes = nextItems.map((item) => item.id);

    patchEchoDataIndexes(nextIndexes);
  };

  return (
    <div className="echo-inventory-board">
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={event => setDraggedPoolId(poolEntryId(event.active.id))}
        onDragCancel={() => setDraggedPoolId(null)}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items.map((item) => item.id)}
          strategy={rectSortingStrategy}
        >
          <div className="echo-drag-board">
            <span className="echo-drag-row-label equipped">{locale(lang).card.echoRows.equipped}</span>
            <span className="echo-drag-row-label spare">{locale(lang).card.echoRows.spare}</span>
            <div className="echo-drag-list">
              {items.map((item) => (
                <EchoInventoryItem
                  key={item.id}
                  baseUrl={BASE_URL}
                  item={item}
                  index={item.id}
                  onSelect={(index) => onClick?.(index as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9)}
                />
              ))}
            </div>
          </div>
        </SortableContext>

        <div className="echo-ocr-board">
          {ocrPanel}
        </div>

        <DragOverlay dropAnimation={null}>
          {draggedEntry && <img className="echo-pool-drag-preview" src={echoIconUrl(draggedEntry.echo?.echoId ?? null)} alt="" />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
