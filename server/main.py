from fastapi import FastAPI
from app.routes.predict_route import router as predict_router


app = FastAPI()

app.include_router(predict_router, prefix="/api", tags=["predict"])

@app.get("/")
def health_check():
    return {"status": "ok"}