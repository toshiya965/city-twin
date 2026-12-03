"""保存済みの結果を、WebSocketで1時刻(15分)ずつ配信する。

実際のセンサーからの配信ではなく、「配信を模した再生」。
画面からの命令(play / pause / seek / speed)で、サーバーが時間を進める。
"""
import asyncio
import json
from dataclasses import dataclass, field

from fastapi import WebSocket, WebSocketDisconnect

TICK_SECONDS = 0.25  # 速度1×で、1時刻を送る間隔。1日は約24秒
SPEEDS = (1, 2, 4)


@dataclass
class Player:
    """1つの接続の再生状態。受信する側が書き換え、送信する側が読む。"""

    last_slot: int
    slot: int = 0
    playing: bool = False
    speed: int = 1
    dirty: bool = False  # 現在の時刻を、まだ送っていない。接続直後は、画面からの命令を待つ
    wake: asyncio.Event = field(default_factory=asyncio.Event)


def _slot(value, player: Player) -> int | None:
    if isinstance(value, int) and not isinstance(value, bool):
        return min(max(value, 0), player.last_slot)
    return None


def apply(player: Player, message: dict) -> None:
    """画面からの命令を、再生状態に反映する。不正な命令は無視する。"""
    action = message.get("action")
    slot = _slot(message.get("slot"), player)

    if action == "play":
        if slot is not None:
            player.slot = slot
        elif player.slot >= player.last_slot:
            player.slot = 0  # 最後まで再生した後は、最初から
        player.playing = True
        player.dirty = True
    elif action == "pause":
        player.playing = False
    elif action == "seek" and slot is not None:
        player.slot = slot
        player.dirty = True
    elif action == "speed" and message.get("value") in SPEEDS:
        player.speed = message["value"]
    else:
        return
    player.wake.set()


async def stream(ws: WebSocket, player: Player, frames: list[dict]) -> None:
    while True:
        player.wake.clear()
        if not (player.playing or player.dirty):
            await player.wake.wait()  # 命令が来るまで待つ
            continue

        player.dirty = False
        slot = player.slot
        await ws.send_json({"type": "frame", **frames[slot]})
        if not player.playing:
            continue

        if slot >= player.last_slot:
            player.playing = False
            await ws.send_json({"type": "end"})
            continue

        if not player.dirty:  # 送っている間に seek が来ていたら、その位置を優先する
            player.slot = slot + 1
            try:
                await asyncio.wait_for(player.wake.wait(), TICK_SECONDS / player.speed)
            except asyncio.TimeoutError:
                pass


async def serve(ws: WebSocket, frames: list[dict]) -> None:
    """接続中の間、命令を受け取りながら配信する。"""
    player = Player(last_slot=len(frames) - 1)
    sender = asyncio.create_task(stream(ws, player, frames))
    try:
        while True:
            try:
                message = await ws.receive_json()
            except json.JSONDecodeError:
                continue
            if isinstance(message, dict):
                apply(player, message)
    except WebSocketDisconnect:
        pass
    finally:
        sender.cancel()
        await asyncio.gather(sender, return_exceptions=True)
