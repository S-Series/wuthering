from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app.services.payload_validation import PayloadError
from app.services.render_service import prepare_render_data
from app.utils.image import ImageLoadError

router = APIRouter(prefix="/render", tags=["render"])


@router.get("/test")
def render_test():
    return {"message": "render router ok"}


@router.post("/card")
def render_card(payload: dict):
    # Plain def: FastAPI runs the blocking Pillow/requests work in its threadpool,
    # so one slow render no longer stalls the event loop (health checks, other requests).
    try:
        image_bytes = prepare_render_data(payload)
    except PayloadError as err:
        raise HTTPException(status_code=422, detail=str(err)) from err
    except ImageLoadError as err:
        raise HTTPException(status_code=502, detail="asset load failed") from err
    return Response(content=image_bytes, media_type="image/png")