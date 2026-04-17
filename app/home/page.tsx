"use client";

import Link from "next/link";
import AuthGuard from "@/components/AuthGuard";
import { useAuthStore } from "@/stores/auth-store";
import styles from "./home.module.css";

const menuItems = [
  {
    title: "모임소개",
    href: "/about",
    tone: "#efe3d1",
    text: "커뮤니티의 결을 먼저 읽어보는 곳",
    position: { top: "14%", left: "7%" },
  },
  {
    title: "공지",
    href: "/notices",
    tone: "#d7e8df",
    text: "운영 소식과 일정 공지 확인",
    position: { top: "39%", left: "4%" },
  },
  {
    title: "멤버",
    href: "/members",
    tone: "#e7dff0",
    text: "지금 함께하는 사람들의 소개",
    position: { top: "64%", left: "7%" },
  },
  {
    title: "이번달 모임",
    href: "/meeting",
    tone: "#dfeaf7",
    text: "대표 모임과 전체 모임 보기",
    position: { top: "14%", right: "7%" },
  },
  {
    title: "열음",
    href: "/insight",
    tone: "#f1ddcf",
    text: "멤버들이 자유롭게 글을 남기는 게시판",
    position: { top: "39%", right: "4%" },
  },
  {
    title: "추천콘텐츠",
    href: "/recommendations",
    tone: "#dfe8cf",
    text: "영감이 되는 링크와 자료 모음",
    position: { top: "64%", right: "7%" },
  },
];

export default function HomePage() {
  const { currentUser } = useAuthStore();

  return (
    <AuthGuard>
      <main
        style={{
          minHeight: "100vh",
          position: "relative",
          overflow: "hidden",
          background:
            "radial-gradient(circle at top, #f7f0e7 0%, #f4f1eb 30%, #e7ecef 100%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.45), rgba(255,255,255,0))",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "absolute",
            width: "36vw",
            height: "36vw",
            minWidth: "300px",
            minHeight: "300px",
            maxWidth: "520px",
            maxHeight: "520px",
            borderRadius: "999px",
            background: "rgba(255,255,255,0.55)",
            filter: "blur(8px)",
            left: "50%",
            top: "52%",
            transform: "translate(-50%, -50%)",
          }}
        />

        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={styles.menuItem}
            style={{
              position: "absolute",
              zIndex: 2,
              ...item.position,
              width: "220px",
              padding: "18px 20px",
              borderRadius: "26px",
              background: item.tone,
              color: "#111827",
              textDecoration: "none",
              boxShadow: "0 18px 50px rgba(15, 23, 42, 0.12)",
              border: "1px solid rgba(255,255,255,0.6)",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ fontSize: "22px", fontWeight: 700 }}>{item.title}</div>
            <div style={{ marginTop: "8px", color: "#4b5563", lineHeight: 1.45 }}>
              {item.text}
            </div>
          </Link>
        ))}

        <section
          style={{
            position: "relative",
            zIndex: 1,
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: "32px",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "min(420px, 86vw)",
              aspectRatio: "1 / 1",
              borderRadius: "999px",
              background:
                "linear-gradient(160deg, rgba(255,255,255,0.9), rgba(245,239,231,0.85))",
              border: "1px solid rgba(255,255,255,0.9)",
              boxShadow: "0 24px 80px rgba(15, 23, 42, 0.14)",
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: "40px",
              pointerEvents: "auto",
            }}
          >
            <div style={{ display: "grid", gap: "14px" }}>
              <p
                style={{
                  letterSpacing: "0.16em",
                  fontSize: "12px",
                  color: "#6b7280",
                  textTransform: "uppercase",
                }}
              >
                Private Community
              </p>
              <h1
                style={{
                  fontSize: "clamp(36px, 6vw, 56px)",
                  lineHeight: 1.05,
                  margin: 0,
                  color: "#111827",
                }}
              >
                고유원
              </h1>
              <p style={{ color: "#4b5563", lineHeight: 1.6, margin: 0 }}>
                {currentUser?.role === "ADMIN"
                  ? "운영자 시점에서 전체 흐름을 관리하고 콘텐츠를 채워가는 공간"
                  : "지금 연결된 사람들과 이번 달의 흐름을 한눈에 고르는 월드 선택 화면"}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                  marginTop: "8px",
                }}
              >
                <Link
                  href="/mypage"
                  className={styles.hubButton}
                  style={{
                    padding: "12px 18px",
                    borderRadius: "999px",
                    background: "#111827",
                    color: "#fff",
                    textDecoration: "none",
                    fontWeight: 600,
                  }}
                >
                  마이페이지
                </Link>
                {currentUser?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className={styles.hubButton}
                    style={{
                      padding: "12px 18px",
                      borderRadius: "999px",
                      background: "#ffffff",
                      color: "#111827",
                      textDecoration: "none",
                      fontWeight: 600,
                      border: "1px solid #d1d5db",
                    }}
                  >
                    관리자 페이지
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </AuthGuard>
  );
}
