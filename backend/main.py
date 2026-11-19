from fastapi import Depends, FastAPI
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Building
from schemas import BuildingOut

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/")
def read_root():
    return{"message":"Hello, City Twin!"}

@app.get("/buildings",response_model=list[BuildingOut])
def list_buildings(db:Session = Depends(get_db)):
    return db.scalars(select(Building).order_by(Building.id)).all()
