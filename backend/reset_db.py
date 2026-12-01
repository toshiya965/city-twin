# このプロジェクトのDB(city_twin)の全テーブルを削除して、作り直す。データは消える。

from sqlalchemy import MetaData

from database import Base, engine
import models  # noqa: F401  モデルを読み込んで、Baseに登録するために必要

# モデルから削除した古いテーブルも消せるよう、DBにある実際のテーブルを調べて削除する
existing = MetaData()
existing.reflect(engine)
existing.drop_all(engine)
Base.metadata.create_all(engine)
print("テーブルを作り直しました(データは空です)")
