"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { apiFetch } from "@/lib/api";

type AboutContent = {
  id: number | null;
  title: string;
  description?: string | null;
  body?: string | null;
  embedUrl?: string | null;
  imageUrl?: string | null;
};

export default function AboutPage() {
  const [content, setContent] = useState<AboutContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadAboutContent = async () => {
      setLoading(true);

      try {
        const data = await apiFetch<AboutContent>("/about-content");
        setContent(data);
        setMessage("");
      } catch (error: any) {
        setMessage(error.message || "모임 소개를 불러오지 못했습니다.");
      } finally {
        setLoading(false);
      }
    };

    loadAboutContent();
  }, []);

  return (
    <AuthGuard>
      <main style={{ maxWidth: "980px", margin: "0 auto", padding: "40px 24px" }}>
        {loading ? (
          <p>모임 소개를 불러오는 중...</p>
        ) : message ? (
          <p>{message}</p>
        ) : content ? (
          content.embedUrl ? (
            <section
              style={{
                border: "1px solid #ddd",
                borderRadius: "24px",
                overflow: "hidden",
                backgroundColor: "#fff",
                boxShadow: "0 18px 48px rgba(15, 23, 42, 0.08)",
              }}
            >
              <iframe
                src={content.embedUrl}
                title="모임 소개 자료"
                style={{
                  width: "100%",
                  minHeight: "78vh",
                  border: "none",
                  display: "block",
                }}
              />
            </section>
          ) : (
            <section
              style={{
                border: "1px dashed #cbd5e1",
                borderRadius: "24px",
                backgroundColor: "#fff",
                padding: "48px 32px",
                textAlign: "center",
                color: "#64748b",
                lineHeight: 1.7,
              }}
            >
              <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#0f172a" }}>
                모임 소개 자료 준비 중
              </h1>
              <p style={{ marginTop: "12px", marginBottom: 0 }}>
                관리자 페이지에서 PPT 또는 PDF 임베드 링크를 등록하면
                <br />
                이 화면에 바로 통째로 표시됩니다.
              </p>
            </section>
          )
        ) : null}
      </main>
    </AuthGuard>
  );
}
