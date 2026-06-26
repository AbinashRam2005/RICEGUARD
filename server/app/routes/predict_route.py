from fastapi import APIRouter, UploadFile, File
from app.services.predict_service import predict_service

router = APIRouter()

@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    result = await predict_service(file)

    return result