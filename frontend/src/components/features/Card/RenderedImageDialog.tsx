import { logClientEvent } from "@/api/logger";
import "./RenderedImageDialog.css";

type Props = {
  imageUrl: string;
  characterId: string;
  downloadLabel: string;
};

function logDownload(characterId: string, result: "success" | "fail", message?: string) {
  void logClientEvent({
    feature: "download",
    eventName: "image_download",
    result,
    message,
    meta: { characterId },
  });
}

function downloadImage(imageUrl: string, characterId: string) {
  try {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `${characterId}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    logDownload(characterId, "success");
  } catch (error) {
    logDownload(
      characterId,
      "fail",
      error instanceof Error ? error.message : "download failed"
    );
  }
}

export default function RenderedImageDialog({ imageUrl, characterId, downloadLabel }: Props) {
  return (
    <div className="rendered-image-dialog">
      <img className="rendered-image-dialog__image" src={imageUrl} />
      <button
        type="button"
        className="rendered-image-dialog__download"
        onClick={() => downloadImage(imageUrl, characterId)}
      >
        {downloadLabel}
      </button>
    </div>
  );
}
