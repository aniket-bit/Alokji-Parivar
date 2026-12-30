"use client";

export default function ChatIndexPage() {
  return (
    <div className="flex h-full min-h-[480px] flex-col items-center justify-center px-8 text-center">
      <p className="text-[20px] font-semibold text-[#1d1d1f]">Select a conversation</p>
      <p className="mt-2 max-w-sm text-[15px] text-[#6e6e73]">
        Choose an advisor on the left, or open a previous chat to continue where you left off.
      </p>
    </div>
  );
}
