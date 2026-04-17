"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { API_BASE_URL, apiFetch } from "@/lib/api";

type MemberCard = {
  id: number;
  loginId: string;
  role: "ADMIN" | "MEMBER" | "GUEST";
  profile?: {
    nickname?: string | null;
    oneLineIntro?: string | null;
    websiteUrl?: string | null;
    profileImage?: string | null;
  } | null;
};

const DEFAULT_PROFILE_IMAGE = "/default-profile.png";

function resolveProfileImage(image: string | null | undefined) {
  if (!image) return DEFAULT_PROFILE_IMAGE;
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return `${API_BASE_URL}${image}`;
}

export default function MembersPage() {
  const [members, setMembers] = useState<MemberCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadMembers = async () => {
    setLoading(true);

    try {
      const data = await apiFetch<MemberCard[]>("/users/members");
      setMembers(data);
      setMessage("");
    } catch (error: any) {
      setMessage(error.message || "멤버 소개를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  return (
    <AuthGuard>
      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "24px" }}>
          멤버 소개
        </h1>

        {loading ? (
          <p>멤버 소개를 불러오는 중...</p>
        ) : message ? (
          <p>{message}</p>
        ) : (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "20px",
            }}
          >
            {members.map((member) => (
              <article
                key={member.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "16px",
                  padding: "20px",
                  display: "grid",
                  gap: "12px",
                }}
              >
	                <img
	                  src={resolveProfileImage(member.profile?.profileImage)}
	                  alt={`${member.profile?.nickname || member.loginId} 프로필`}
	                  style={{
	                    width: "100%",
	                    aspectRatio: "1 / 1",
	                    objectFit: "cover",
	                    borderRadius: "12px",
	                    border: "1px solid #ddd",
	                    padding: 0,
	                    backgroundColor: "#fafafa",
	                  }}
	                />

                <div>
                  <h2 style={{ fontSize: "18px", fontWeight: 700 }}>
                    {member.profile?.nickname || member.loginId}
                  </h2>
                  <p style={{ color: "#666", marginTop: "8px" }}>
                    {member.profile?.oneLineIntro || "아직 한줄소개가 없습니다."}
                  </p>
                </div>

                {member.profile?.websiteUrl ? (
                  <a
                    href={member.profile.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: "#1d4ed8", textDecoration: "underline" }}
                  >
                    링크 이동
                  </a>
                ) : (
                  <p style={{ color: "#999" }}>등록된 링크가 없습니다.</p>
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </AuthGuard>
  );
}
