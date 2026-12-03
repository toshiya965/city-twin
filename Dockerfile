# 公開版: 画面(React)をビルドし、APIサーバー(FastAPI)が画面とAPIの両方を配る。

# 1. 画面をビルドする
FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. APIサーバー
FROM python:3.13-slim
WORKDIR /app/backend
ENV PYTHONUNBUFFERED=1 \
    DATABASE_URL=sqlite:////tmp/city_twin.db \
    STATIC_DIR=/app/static
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /app/frontend/dist /app/static

# 管理者権限のないユーザーで動かす
RUN useradd --create-home app
USER app

# 起動のたびにデータを作り直してから、サーバーを起動する(公開先が PORT を指定する)
CMD ["sh", "-c", "python create_tables.py && python seed.py && python generate.py && uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
