"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

interface Props {
  slug: string;
  allEnrolled: boolean;
  remaining: number;
}

export default function EnrollButton({ slug, allEnrolled, remaining }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (allEnrolled) {
    return (
      <span className="mt-2 inline-block text-sm text-green-600 dark:text-green-400 font-medium">
        ✅ 已全部加入
      </span>
    );
  }

  async function handleEnroll() {
    setLoading(true);
    try {
      const res = await fetch(`/api/sets/${slug}/enroll`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        toast.success(`已加入 ${data.added} 個新單字！`);
        router.refresh();
      } else {
        toast.error("加入失敗");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleEnroll}
      disabled={loading}
      className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
    >
      {loading ? "加入中..." : `加入 ${remaining} 個單字`}
    </button>
  );
}
