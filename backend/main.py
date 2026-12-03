import os
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, HTTPException, Response, WebSocket
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Building, SimulationRun
from live import serve
from runs import InvalidCondition, build_frames, create_run, load_day
from scenarios import BUDGET_MAN_YEN, MEASURES, SCENARIOS
from schemas import BuildingOut, CatalogOut, RunDetailOut, RunIn, RunOut

app = FastAPI()

# 別のURLで動く画面のうち、APIの利用を許可するもの(カンマ区切り)。初期値は開発用の画面
# 公開版は画面とAPIが同じURLなので、指定は不要
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

# 同時に配信できる接続の上限(公開版で、接続が際限なく増えないようにする)
MAX_STREAMS = 50
active_streams = 0

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def to_detail(db: Session, run: SimulationRun) -> RunDetailOut:
    summary = RunOut.model_validate(run).model_dump()
    return RunDetailOut(**summary, **load_day(db, run))


@app.get("/health")
def health():
    """公開先が、サーバーの生存を確認するためのURL"""
    return {"status": "ok"}


@app.get("/buildings", response_model=list[BuildingOut])
def list_buildings(db: Session = Depends(get_db)):
    return db.scalars(select(Building).order_by(Building.id)).all()


@app.get("/catalog", response_model=CatalogOut)
def get_catalog():
    return {
        "scenarios": list(SCENARIOS.values()),
        "measures": list(MEASURES.values()),
        "budget_man_yen": BUDGET_MAN_YEN,
    }


@app.post("/runs", response_model=RunDetailOut, status_code=201)
def post_run(body: RunIn, response: Response, db: Session = Depends(get_db)):
    try:
        run, created = create_run(db, body.scenario_code, body.measure_codes)
    except InvalidCondition as e:
        raise HTTPException(status_code=422, detail=str(e))
    if not created:
        response.status_code = 200  # 保存済みの結果を返した
    return to_detail(db, run)


@app.get("/runs", response_model=list[RunOut])
def list_runs(db: Session = Depends(get_db)):
    return db.scalars(select(SimulationRun).order_by(SimulationRun.id.desc())).all()


@app.get("/runs/{run_id}", response_model=RunDetailOut)
def get_run(run_id: int, db: Session = Depends(get_db)):
    run = db.get(SimulationRun, run_id)
    if run is None:
        raise HTTPException(status_code=404, detail="実行結果がありません")
    return to_detail(db, run)


def read_frames(run_id: int) -> list[dict] | None:
    """配信する1日分を読み込む。DBの接続は、読み終えたらすぐ閉じる。"""
    with SessionLocal() as db:
        run = db.get(SimulationRun, run_id)
        return None if run is None else build_frames(load_day(db, run))


def is_allowed_origin(origin: str | None, host: str | None) -> bool:
    """WebSocketの接続元が、許可した画面か、このサーバー自身が配っている画面かを調べる"""
    if not origin:
        return False
    return origin in ALLOWED_ORIGINS or urlsplit(origin).netloc == host


@app.websocket("/ws/runs/{run_id}")
async def stream_run(websocket: WebSocket, run_id: int):
    global active_streams
    # CORSの設定はWebSocketには効かないので、接続元を自分で確認する
    if not is_allowed_origin(websocket.headers.get("origin"), websocket.headers.get("host")):
        await websocket.close(code=1008)
        return
    if active_streams >= MAX_STREAMS:
        await websocket.close(code=1013)  # 混み合っているので、後で接続し直してもらう
        return
    frames = await run_in_threadpool(read_frames, run_id)
    if frames is None:
        await websocket.close(code=4404)
        return
    await websocket.accept()
    active_streams += 1
    try:
        await serve(websocket, frames)
    finally:
        active_streams -= 1


# 公開版では、ビルドした画面のファイルも、このサーバーが配る。
# API より後に登録しないと、APIのURLまで画面のファイルとして扱われてしまう
STATIC_DIR = os.getenv("STATIC_DIR")
if STATIC_DIR:
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="frontend")
