from database import Base, engine
import models  # noqa: F401  モデルを読み込んで、Baseに登録するために必要

Base.metadata.create_all(engine)
print("テーブルを作成しました")
