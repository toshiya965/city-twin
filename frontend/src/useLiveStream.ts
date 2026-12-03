import { useCallback, useEffect, useRef, useState } from 'react'
import { WS_URL } from './api'
import type { Frame } from './types'

const MAX_RETRIES = 5

type ServerMessage = ({ type: 'frame' } & Frame) | { type: 'end' }

// 保存済みの結果を、サーバーからWebSocketで1時刻ずつ受け取る。
// 再生・一時停止・速度・時刻の移動は、サーバーへの命令として送る。
export function useLiveStream(
  runId: number | null,
  lastSlot: number,
  initialSlot: number,
  onFrame: (frame: Frame) => void,
) {
  const [received, setReceived] = useState<{ runId: number; frame: Frame } | null>(null)
  const [connected, setConnected] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeedState] = useState(1)

  const socket = useRef<WebSocket | null>(null)
  // 接続し直したときに、サーバーの状態を画面に合わせるための記憶
  const want = useRef({ playing: false, speed: 1, slot: initialSlot })
  const onFrameRef = useRef(onFrame)
  useEffect(() => {
    onFrameRef.current = onFrame
  })

  const send = useCallback((message: object) => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify(message))
    }
  }, [])

  useEffect(() => {
    if (runId === null) return
    const stopped = new AbortController() // 画面を離れたら、つなぎ直さない
    let retries = 0
    let retryTimer: ReturnType<typeof setTimeout>

    function open() {
      const ws = new WebSocket(`${WS_URL}/ws/runs/${runId}`)
      socket.current = ws

      ws.onopen = () => {
        retries = 0
        setConnected(true)
        // サーバーは 0 時・停止中から始まるので、画面の状態に合わせる
        const { playing, speed, slot } = want.current
        ws.send(JSON.stringify({ action: 'speed', value: speed }))
        ws.send(JSON.stringify(playing ? { action: 'play', slot } : { action: 'seek', slot }))
      }
      ws.onmessage = (event) => {
        const message: ServerMessage = JSON.parse(event.data)
        if (message.type === 'frame') {
          want.current.slot = message.slot
          setReceived({ runId: runId as number, frame: message })
          onFrameRef.current(message)
        } else {
          want.current.playing = false
          setPlaying(false)
        }
      }
      ws.onclose = () => {
        setConnected(false)
        if (!stopped.signal.aborted && retries < MAX_RETRIES) {
          retries += 1
          retryTimer = setTimeout(open, 1000 * retries) // 少しずつ間隔を空けて、つなぎ直す
        }
      }
    }

    // 開発時の二重実行で、すぐに閉じる接続を作らないよう、1拍おいてから接続する
    const startTimer = setTimeout(open, 0)
    return () => {
      stopped.abort()
      clearTimeout(startTimer)
      clearTimeout(retryTimer)
      socket.current?.close()
      socket.current = null
    }
  }, [runId])

  const play = useCallback(() => {
    want.current.playing = true
    setPlaying(true)
    // 最後まで来ていたら、時刻を指定せず、サーバーに最初からやり直してもらう
    send(
      want.current.slot < lastSlot
        ? { action: 'play', slot: want.current.slot }
        : { action: 'play' },
    )
  }, [send, lastSlot])

  const pause = useCallback(() => {
    want.current.playing = false
    setPlaying(false)
    send({ action: 'pause' })
  }, [send])

  const seek = useCallback(
    (slot: number) => {
      want.current.slot = slot
      send({ action: 'seek', slot })
    },
    [send],
  )

  const setSpeed = useCallback(
    (value: number) => {
      want.current.speed = value
      setSpeedState(value)
      send({ action: 'speed', value })
    },
    [send],
  )

  return {
    frame: received && received.runId === runId ? received.frame : null,
    connected,
    playing,
    speed,
    play,
    pause,
    seek,
    setSpeed,
  }
}
