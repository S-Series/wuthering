import { useState } from "react";

import EchoOcrPanel from "./Ocr/EchoOcrPanel";
import EchoManagerLayout from "./EchoManagerLayout";
import { useEchoOcrPool } from "./Ocr/useEchoOcrPool";

import "./EchoManager.css";

type EchoIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export default function EchoManager() {
  const [selectIdx, setSelectIdx] = useState<EchoIndex>(0);
  const pool = useEchoOcrPool();
  // An OCR result picked for editing. Picking a slot switches the editor back to that slot.
  const [poolSelectedId, setPoolSelectedId] = useState<string | null>(null);
  const draftEntry = pool.entries.find(entry => entry.id === poolSelectedId && entry.status === "done");
  const selectSlot: typeof setSelectIdx = value => {
    setPoolSelectedId(null);
    setSelectIdx(value);
  };

  return (
    <div className="ocr-comp-body echo-data-manager">
      <div className="echo-manager-section echo">
        <div className="echo-manager-content">
          <EchoManagerLayout
            selectIdx={selectIdx}
            setSelectIdx={selectSlot}
            draft={draftEntry?.echo ? { echo: draftEntry.echo, onChange: echo => pool.update(draftEntry.id, echo) } : undefined}
            pool={pool}
            ocrPanel={
              <EchoOcrPanel
                pool={pool}
                selectedId={draftEntry?.id ?? null}
                onSelect={setPoolSelectedId}
              />
            }
          />
        </div>
      </div>
    </div>
  );
}
