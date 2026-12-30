"use client";

import dynamic from "next/dynamic";

const CommandPalette = dynamic(
  () => import("@/components/ui/command-palette").then((m) => m.CommandPalette),
  { ssr: false }
);

const AuditLeadModal = dynamic(
  () => import("@/components/ui/audit-lead-modal").then((m) => m.AuditLeadModal),
  { ssr: false }
);

const AuthModal = dynamic(
  () => import("@/components/ui/auth-modal").then((m) => m.AuthModal),
  { ssr: false }
);

const AiVoiceChatBot = dynamic(
  () => import("@/components/ui/ai-voice-chat-bot").then((m) => m.AiVoiceChatBot),
  { ssr: false }
);

const Cursor3D = dynamic(
  () => import("@/components/ui/cursor-3d").then((m) => m.Cursor3D),
  { ssr: false }
);

export function DeferredGlobalOverlays() {
  return (
    <>
      <CommandPalette />
      <AuditLeadModal />
      <AuthModal />
      <AiVoiceChatBot />
      <Cursor3D />
    </>
  );
}
