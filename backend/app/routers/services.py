from fastapi import APIRouter, HTTPException

from app.models import Service

router = APIRouter(prefix="/services", tags=["services"])


@router.get("")
async def list_services():
    return await Service.find_all().sort("order").to_list()


@router.get("/{slug}")
async def get_service(slug: str):
    svc = await Service.find_one({"slug": slug})
    if not svc:
        raise HTTPException(404, "Service not found")
    return svc
