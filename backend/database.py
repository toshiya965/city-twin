import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()


def database_url() -> str:
    """接続先を決める。DATABASE_URL があればそれを使い、なければ MySQL(MariaDB)の設定から組み立てる。

    手元の開発は .env の DB_* で MariaDB に、公開版は DATABASE_URL で SQLite に接続する。
    """
    url = os.getenv("DATABASE_URL")
    if url:
        return url
    return (
        f"mysql+pymysql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
        f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
    )


url = database_url()
# SQLite は初期設定だと、接続を作ったスレッド以外から使えないので、許可する
connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
engine = create_engine(url, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass
