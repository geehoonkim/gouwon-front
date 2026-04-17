"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

type Meeting = {
  id: number;
  title: string;
  description?: string | null;
  location?: string | null;
  meetingAt: string;
  isFeatured: boolean;
  participantCount: number;
  isJoined: boolean;
};

export default function MeetingPage() {
  const { accessToken, currentUser } = useAuthStore();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadMeetings = async () => {
    if (!accessToken) return;

    setLoading(true);

    try {
      setMessage("");
      const data = await apiFetch<Meeting[]>("/meetings");
      setMeetings(data);
    } catch (error: any) {
      setMessage(error.message || "모임 정보를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadMeetings();
  }, [accessToken]);

  const handleJoin = async (meetingId: number) => {
    setMessage("");

    try {
      await apiFetch(`/meetings/${meetingId}/join`, {
        method: "POST",
      });
      await loadMeetings();
    } catch (error: any) {
      setMessage(error.message || "모임 신청 실패");
    }
  };

  const handleCancel = async (meetingId: number) => {
    setMessage("");

    try {
      await apiFetch(`/meetings/${meetingId}/join`, {
        method: "DELETE",
      });
      await loadMeetings();
    } catch (error: any) {
      setMessage(error.message || "모임 신청 취소 실패");
    }
  };

  const featuredMeeting = meetings.find((meeting) => meeting.isFeatured);

  return (
    <AuthGuard>
      <main style={{ maxWidth: "960px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "24px" }}>
          이번달 모임
        </h1>

        {message && (
          <p style={{ marginBottom: "20px", color: "#666" }}>{message}</p>
        )}

        {loading ? (
          <p>{accessToken ? "모임 정보를 불러오는 중..." : "인증 정보를 불러오는 중..."}</p>
        ) : (
          <>
            <section
              style={{
                border: "1px solid #ddd",
                borderRadius: "16px",
                padding: "24px",
                marginBottom: "32px",
                backgroundColor: "#fafafa",
              }}
            >
              <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "12px" }}>
                이번달 대표 모임
              </h2>

              {!featuredMeeting ? (
                <p>아직 대표 모임이 지정되지 않았습니다.</p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  <h3 style={{ fontSize: "20px", fontWeight: 700 }}>
                    {featuredMeeting.title}
                  </h3>
                  <p>{featuredMeeting.description || "설명이 아직 없습니다."}</p>
                  <p>장소: {featuredMeeting.location || "미정"}</p>
                  <p>
                    일시: {new Date(featuredMeeting.meetingAt).toLocaleString("ko-KR")}
                  </p>
                  <p>참여 인원: {featuredMeeting.participantCount}명</p>

                  {currentUser?.role === "GUEST" ? (
                    <p style={{ color: "#666" }}>
                      게스트는 모임 신청이 불가능합니다.
                    </p>
                  ) : featuredMeeting.isJoined ? (
                    <button
                      type="button"
                      onClick={() => handleCancel(featuredMeeting.id)}
                      style={{ width: "fit-content" }}
                    >
                      참여 취소
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoin(featuredMeeting.id)}
                      style={{ width: "fit-content" }}
                    >
                      참여
                    </button>
                  )}
                </div>
              )}
            </section>

            <section>
              <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "16px" }}>
                모임 리스트
              </h2>

              <div style={{ display: "grid", gap: "16px" }}>
                {meetings.length === 0 && <p>등록된 모임이 없습니다.</p>}

                {meetings.map((meeting) => (
                  <article
                    key={meeting.id}
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: "12px",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                        alignItems: "flex-start",
                      }}
                    >
                      <div style={{ display: "grid", gap: "8px" }}>
                        <h3 style={{ fontSize: "18px", fontWeight: 700 }}>
                          {meeting.title}
                          {meeting.isFeatured ? " (대표 모임)" : ""}
                        </h3>
                        <p>{meeting.description || "설명이 아직 없습니다."}</p>
                        <p>장소: {meeting.location || "미정"}</p>
                        <p>
                          일시: {new Date(meeting.meetingAt).toLocaleString("ko-KR")}
                        </p>
                        <p>참여 인원: {meeting.participantCount}명</p>
                      </div>

                      {currentUser?.role === "GUEST" ? null : meeting.isJoined ? (
                        <button type="button" onClick={() => handleCancel(meeting.id)}>
                          참여 취소
                        </button>
                      ) : (
                        <button type="button" onClick={() => handleJoin(meeting.id)}>
                          참여
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </AuthGuard>
  );
}
