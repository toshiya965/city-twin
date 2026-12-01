from database import Base, engine
import models  # noqa: F401  モデルを読み込んで、Baseに登録するために必要

Base.metadata.drop_all(engine)
Base.metadata.create_all(engine)
print("テーブルを作り直しました(データは空です)")