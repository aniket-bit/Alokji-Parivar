"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ICE_SERVERS: RTCIceServer[] = [{ urls: "stun:stun.l.google.com:19302" }];

type VoiceCallPanelProps = {
  roomId: string;
  sendSignal: (payload: Record<string, unknown>) => void;
  onSignal: (handler: (data: Record<string, unknown>) => void) => () => void;
  localUserId: string;
};

export function VoiceCallPanel({ roomId, sendSignal, onSignal, localUserId }: VoiceCallPanelProps) {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("Voice calls use secure WebRTC over the internet.");
  const [incoming, setIncoming] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingOfferRef = useRef<RTCSessionDescriptionInit | null>(null);
  const callIdRef = useRef<string | null>(null);
  const callStartedRef = useRef<number | null>(null);

  const cleanup = useCallback(() => {
    const hadCall = Boolean(pcRef.current);
    if (hadCall && callIdRef.current) {
      const duration =
        callStartedRef.current != null ? Math.max(0, Math.floor((Date.now() - callStartedRef.current) / 1000)) : undefined;
      sendSignal({
        type: "call-event",
        event: "ended",
        call_id: callIdRef.current,
        duration_seconds: duration,
        room_id: roomId,
      });
      callIdRef.current = null;
      callStartedRef.current = null;
    }
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pendingIceRef.current = [];
    pendingOfferRef.current = null;
    setIncoming(false);
    setActive(false);
    setStatus("Voice calls use secure WebRTC over the internet.");
  }, [roomId, sendSignal]);

  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  const ensurePeerConnection = useCallback(async () => {
    if (pcRef.current) return pcRef.current;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    localStreamRef.current = stream;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (ev) => {
      if (remoteAudioRef.current && ev.streams[0]) {
        remoteAudioRef.current.srcObject = ev.streams[0];
        void remoteAudioRef.current.play();
      }
    };

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignal({ type: "webrtc-ice", candidate: ev.candidate.toJSON(), room_id: roomId });
      }
    };

    setActive(true);
    return pc;
  }, [roomId, sendSignal]);

  const handleRemoteOffer = useCallback(
    async (sdp: RTCSessionDescriptionInit) => {
      setIncoming(false);
      setStatus("Connecting call…");
      const pc = await ensurePeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendSignal({ type: "webrtc-answer", sdp: answer, room_id: roomId });
      for (const c of pendingIceRef.current) {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      }
      pendingIceRef.current = [];
      setStatus("Connected — speak now.");
    },
    [ensurePeerConnection, roomId, sendSignal],
  );

  useEffect(() => {
    const handler = async (data: Record<string, unknown>) => {
      const type = data.type as string;
      const from = data.sender_id as string | undefined;
      if (from === localUserId) return;

      try {
        if (type === "call-event") {
          if (data.event === "started") {
            if (data.call_id) callIdRef.current = String(data.call_id);
            if (!pcRef.current) {
              setIncoming(true);
              setStatus("Incoming voice call — tap Answer to pick up.");
            }
          } else if (data.event === "ended") {
            cleanup();
          }
          return;
        }

        if (type === "webrtc-offer" && data.sdp) {
          const sdp = data.sdp as RTCSessionDescriptionInit;
          if (incoming || !pcRef.current) {
            pendingOfferRef.current = sdp;
            setIncoming(true);
            setStatus("Incoming voice call — tap Answer to pick up.");
          } else {
            await handleRemoteOffer(sdp);
          }
        } else if (type === "webrtc-answer" && data.sdp) {
          const pc = pcRef.current;
          if (!pc) return;
          await pc.setRemoteDescription(new RTCSessionDescription(data.sdp as RTCSessionDescriptionInit));
          setStatus("Connected — speak now.");
        } else if (type === "webrtc-ice" && data.candidate) {
          const candidate = data.candidate as RTCIceCandidateInit;
          const pc = pcRef.current;
          if (!pc || !pc.remoteDescription) {
            pendingIceRef.current.push(candidate);
            return;
          }
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch {
        setStatus("Could not complete call setup.");
      }
    };
    return onSignal(handler);
  }, [cleanup, handleRemoteOffer, incoming, localUserId, onSignal]);

  async function startCall() {
    try {
      setStatus("Requesting microphone…");
      const pc = await ensurePeerConnection();
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      callStartedRef.current = Date.now();
      sendSignal({ type: "call-event", event: "started", room_id: roomId });
      sendSignal({ type: "webrtc-offer", sdp: offer, room_id: roomId });
      setStatus("Calling… waiting for the other party.");
    } catch {
      setStatus("Microphone access is required for voice calls.");
      cleanup();
    }
  }

  async function answerCall() {
    const offer = pendingOfferRef.current;
    if (offer) {
      await handleRemoteOffer(offer);
      pendingOfferRef.current = null;
    } else {
      setStatus("Waiting for caller signal…");
    }
  }

  function declineCall() {
    pendingOfferRef.current = null;
    setIncoming(false);
    setStatus("Call declined.");
    sendSignal({ type: "call-event", event: "ended", room_id: roomId });
  }

  return (
    <div className="mt-6 rounded-2xl border border-black/[0.06] bg-[#fbfbfd] p-5">
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />
      {incoming && !active && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 ring-1 ring-emerald-200">
          <p className="text-[14px] font-semibold text-emerald-900">Incoming voice call</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void answerCall()}
              className="rounded-full bg-emerald-600 px-5 py-2 text-[13px] font-medium text-white hover:bg-emerald-700"
            >
              Answer
            </button>
            <button
              type="button"
              onClick={declineCall}
              className="rounded-full border border-emerald-300 px-5 py-2 text-[13px] font-medium text-emerald-900"
            >
              Decline
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold text-[#1d1d1f]">Voice call</p>
          <p className="mt-1 text-[13px] text-[#6e6e73]">{status}</p>
        </div>
        <div className="flex gap-2">
          {!active && !incoming ? (
            <button
              type="button"
              onClick={() => void startCall()}
              className="rounded-full bg-[#1d1d1f] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-black"
            >
              Start voice call
            </button>
          ) : active ? (
            <button
              type="button"
              onClick={cleanup}
              className="rounded-full bg-red-600 px-5 py-2.5 text-[14px] font-medium text-white hover:bg-red-700"
            >
              End call
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
