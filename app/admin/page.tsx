"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import { API_BASE_URL, apiFetch } from "@/lib/api";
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

type Recommendation = {
  id: number;
  title: string;
  description?: string | null;
  linkUrl?: string | null;
  imageUrl?: string | null;
  createdAt: string;
  meeting?: {
    id: number;
    title: string;
    meetingAt: string;
  } | null;
};

type AboutContent = {
  id: number | null;
  title: string;
  description?: string | null;
  body?: string | null;
  embedUrl?: string | null;
  imageUrl?: string | null;
};

export default function AdminPage() {
  const router = useRouter();
  const { accessToken, currentUser, logout } = useAuthStore();
  const recommendationImageInputRef = useRef<HTMLInputElement | null>(null);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MEMBER");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDescription, setMeetingDescription] = useState("");
  const [meetingLocation, setMeetingLocation] = useState("");
  const [meetingAt, setMeetingAt] = useState("");
  const [editingMeetingId, setEditingMeetingId] = useState<number | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [aboutEmbedUrl, setAboutEmbedUrl] = useState("");
  const [recommendationTitle, setRecommendationTitle] = useState("");
  const [recommendationDescription, setRecommendationDescription] = useState("");
  const [recommendationLinkUrl, setRecommendationLinkUrl] = useState("");
  const [recommendationImageUrl, setRecommendationImageUrl] = useState("");
  const [recommendationMeetingId, setRecommendationMeetingId] = useState("");
  const [recommendationImageFile, setRecommendationImageFile] = useState<File | null>(null);
  const [editingRecommendationId, setEditingRecommendationId] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploadingRecommendationImage, setUploadingRecommendationImage] = useState(false);

  const loadMeetings = async () => {
    if (!accessToken) return;

    try {
      setResult("");
      const data = await apiFetch<Meeting[]>("/meetings");
      setMeetings(data);
    } catch (error: any) {
      setResult(error.message || "모임 목록 조회 실패");
    }
  };

  const loadRecommendations = async () => {
    if (!accessToken) return;

    try {
      setResult("");
      const data = await apiFetch<Recommendation[]>("/recommendations");
      setRecommendations(data);
    } catch (error: any) {
      setResult(error.message || "추천 콘텐츠 목록 조회 실패");
    }
  };

  const loadAboutContent = async () => {
    if (!accessToken) return;

    try {
      const data = await apiFetch<AboutContent>("/about-content");
      setAboutEmbedUrl(data.embedUrl || "");
    } catch (error: any) {
      setResult(error.message || "모임 소개 조회 실패");
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    loadMeetings();
    loadRecommendations();
    loadAboutContent();
  }, [accessToken]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch("/users/admin-create", {
        method: "POST",
        body: JSON.stringify({
          loginId,
          password,
          role,
        }),
      });

      setResult(`성공: ${JSON.stringify(data, null, 2)}`);
      setLoginId("");
      setPassword("");
      setRole("MEMBER");
    } catch (error) {
      setResult("에러: 서버 연결 실패");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    logout();
    router.replace("/login");
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch("/meetings", {
        method: "POST",
        body: JSON.stringify({
          title: meetingTitle,
          description: meetingDescription,
          location: meetingLocation,
          meetingAt,
        }),
      });

      setResult(`모임 생성 성공: ${JSON.stringify(data, null, 2)}`);
      setMeetingTitle("");
      setMeetingDescription("");
      setMeetingLocation("");
      setMeetingAt("");
      await loadMeetings();
    } catch (error: any) {
      setResult(error.message || "모임 생성 실패");
    } finally {
      setLoading(false);
    }
  };

  const handleStartEditMeeting = (meeting: Meeting) => {
    setEditingMeetingId(meeting.id);
    setMeetingTitle(meeting.title);
    setMeetingDescription(meeting.description || "");
    setMeetingLocation(meeting.location || "");

    const localDateTime = new Date(meeting.meetingAt)
      .toISOString()
      .slice(0, 16);
    setMeetingAt(localDateTime);
    setResult("");
  };

  const handleCancelEditMeeting = () => {
    setEditingMeetingId(null);
    setMeetingTitle("");
    setMeetingDescription("");
    setMeetingLocation("");
    setMeetingAt("");
  };

  const handleUpdateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMeetingId) return;

    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch(`/meetings/${editingMeetingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: meetingTitle,
          description: meetingDescription,
          location: meetingLocation,
          meetingAt,
        }),
      });

      handleCancelEditMeeting();
      setResult(`모임 수정 성공: ${JSON.stringify(data, null, 2)}`);
      await loadMeetings();
    } catch (error: any) {
      setResult(error.message || "모임 수정 실패");
    } finally {
      setLoading(false);
    }
  };

  const handleSetFeatured = async (meetingId: number) => {
    setResult("");

    try {
      await apiFetch(`/meetings/${meetingId}/feature`, {
        method: "POST",
      });
      await loadMeetings();
    } catch (error: any) {
      setResult(error.message || "대표 모임 지정 실패");
    }
  };

  const resetRecommendationForm = () => {
    setEditingRecommendationId(null);
    setRecommendationTitle("");
    setRecommendationDescription("");
    setRecommendationLinkUrl("");
    setRecommendationImageUrl("");
    setRecommendationMeetingId("");
    setRecommendationImageFile(null);
  };

  const handleRecommendationImageUpload = async () => {
    if (!recommendationImageFile) {
      setResult("업로드할 추천 콘텐츠 이미지를 먼저 선택해주세요.");
      return;
    }

    setUploadingRecommendationImage(true);
    setResult("");

    try {
      const formData = new FormData();
      formData.append("image", recommendationImageFile);

      const data = await apiFetch<{
        message: string;
        imageUrl: string | null;
      }>("/recommendations/image", {
        method: "POST",
        body: formData,
      });

      setRecommendationImageUrl(data.imageUrl || "");
      setRecommendationImageFile(null);
      if (recommendationImageInputRef.current) {
        recommendationImageInputRef.current.value = "";
      }
      setResult("추천 콘텐츠 이미지 업로드 완료");
    } catch (error: any) {
      setResult(error.message || "추천 콘텐츠 이미지 업로드 실패");
    } finally {
      setUploadingRecommendationImage(false);
    }
  };

  const handleCreateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch("/recommendations", {
        method: "POST",
        body: JSON.stringify({
          title: recommendationTitle,
          description: recommendationDescription,
          linkUrl: recommendationLinkUrl,
          imageUrl: recommendationImageUrl,
          meetingId: recommendationMeetingId ? Number(recommendationMeetingId) : null,
        }),
      });

      setResult(`추천 콘텐츠 생성 성공: ${JSON.stringify(data, null, 2)}`);
      resetRecommendationForm();
      await loadRecommendations();
    } catch (error: any) {
      setResult(error.message || "추천 콘텐츠 생성 실패");
    } finally {
      setLoading(false);
    }
  };

  const handleStartEditRecommendation = (item: Recommendation) => {
    setEditingRecommendationId(item.id);
    setRecommendationTitle(item.title);
    setRecommendationDescription(item.description || "");
    setRecommendationLinkUrl(item.linkUrl || "");
    setRecommendationImageUrl(item.imageUrl || "");
    setRecommendationMeetingId(item.meeting?.id ? String(item.meeting.id) : "");
    setResult("");
  };

  const handleUpdateRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecommendationId) return;

    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch(`/recommendations/${editingRecommendationId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: recommendationTitle,
          description: recommendationDescription,
          linkUrl: recommendationLinkUrl,
          imageUrl: recommendationImageUrl,
          meetingId: recommendationMeetingId ? Number(recommendationMeetingId) : null,
        }),
      });

      setResult(`추천 콘텐츠 수정 성공: ${JSON.stringify(data, null, 2)}`);
      resetRecommendationForm();
      await loadRecommendations();
    } catch (error: any) {
      setResult(error.message || "추천 콘텐츠 수정 실패");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecommendation = async (id: number) => {
    setResult("");

    try {
      await apiFetch(`/recommendations/${id}`, {
        method: "DELETE",
      });
      if (editingRecommendationId === id) {
        resetRecommendationForm();
      }
      await loadRecommendations();
    } catch (error: any) {
      setResult(error.message || "추천 콘텐츠 삭제 실패");
    }
  };

  const handleSaveAboutContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult("");

    try {
      const data = await apiFetch("/about-content", {
        method: "PUT",
        body: JSON.stringify({
          embedUrl: aboutEmbedUrl,
        }),
      });

      setResult(`모임 소개 저장 성공: ${JSON.stringify(data, null, 2)}`);
      await loadAboutContent();
    } catch (error: any) {
      setResult(error.message || "모임 소개 저장 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard requiredRole="ADMIN">
      <main style={{ maxWidth: "720px", margin: "0 auto", padding: "40px 24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "32px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: 700 }}>관리자 페이지</h1>
            {currentUser && (
              <p style={{ color: "#666", marginTop: "8px" }}>
                현재 로그인: {currentUser.loginId} ({currentUser.role})
              </p>
            )}
          </div>

          <button
            onClick={handleLogout}
            style={{
              padding: "10px 14px",
              border: "1px solid #ccc",
              borderRadius: "8px",
              cursor: "pointer",
              background: "white",
            }}
          >
            로그아웃
          </button>
        </div>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            모임 소개 관리
          </h2>

          <form
            onSubmit={handleSaveAboutContent}
            style={{ display: "grid", gap: "12px", maxWidth: "620px" }}
          >
            <input
              type="text"
              value={aboutEmbedUrl}
              onChange={(e) => setAboutEmbedUrl(e.target.value)}
              placeholder="PPT / PDF embed URL"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <p style={{ color: "#64748b", fontSize: "14px", lineHeight: 1.6, margin: 0 }}>
              모임 소개는 일반 글쓰기 대신 PPT/PDF 자료를 바로 보여주는 방식으로
              운영합니다. 문서 임베드 링크만 등록하면 `/about` 페이지에 바로
              표시됩니다.
            </p>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {loading ? "저장 중..." : "모임 소개 저장"}
            </button>
          </form>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            멤버 생성
          </h2>

          <form
            onSubmit={handleCreateUser}
            style={{ display: "grid", gap: "12px", maxWidth: "420px" }}
          >
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="생성할 로그인 아이디"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="초기 비밀번호"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            >
              <option value="GUEST">GUEST</option>
              <option value="MEMBER">MEMBER</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {loading ? "생성 중..." : "멤버 생성"}
            </button>
          </form>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            {editingMeetingId ? "모임 수정" : "모임 생성"}
          </h2>

          <form
            onSubmit={editingMeetingId ? handleUpdateMeeting : handleCreateMeeting}
            style={{ display: "grid", gap: "12px", maxWidth: "520px" }}
          >
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="모임 제목"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <textarea
              value={meetingDescription}
              onChange={(e) => setMeetingDescription(e.target.value)}
              placeholder="모임 설명"
              rows={4}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <input
              type="text"
              value={meetingLocation}
              onChange={(e) => setMeetingLocation(e.target.value)}
              placeholder="장소"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <input
              type="datetime-local"
              value={meetingAt}
              onChange={(e) => setMeetingAt(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {loading
                ? editingMeetingId
                  ? "수정 중..."
                  : "생성 중..."
                : editingMeetingId
                  ? "모임 수정"
                  : "모임 생성"}
            </button>

            {editingMeetingId && (
              <button
                type="button"
                onClick={handleCancelEditMeeting}
                style={{
                  padding: "12px 16px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  cursor: "pointer",
                  background: "white",
                }}
              >
                수정 취소
              </button>
            )}
          </form>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            대표 모임 지정
          </h2>

          <div style={{ display: "grid", gap: "12px" }}>
            {!accessToken ? (
              <p>인증 정보를 불러오는 중입니다.</p>
            ) : meetings.length === 0 ? (
              <p>등록된 모임이 없습니다.</p>
            ) : null}

            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700 }}>
                    {meeting.title}
                    {meeting.isFeatured ? " (대표 모임)" : ""}
                  </p>
                  <p style={{ color: "#666" }}>
                    {new Date(meeting.meetingAt).toLocaleString("ko-KR")}
                  </p>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => handleStartEditMeeting(meeting)}
                  >
                    수정
                  </button>
                  <button type="button" onClick={() => handleSetFeatured(meeting.id)}>
                    대표 지정
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            {editingRecommendationId ? "추천 콘텐츠 수정" : "추천 콘텐츠 생성"}
          </h2>

          <form
            onSubmit={
              editingRecommendationId
                ? handleUpdateRecommendation
                : handleCreateRecommendation
            }
            style={{ display: "grid", gap: "12px", maxWidth: "520px" }}
          >
            <input
              type="text"
              value={recommendationTitle}
              onChange={(e) => setRecommendationTitle(e.target.value)}
              placeholder="콘텐츠 제목"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <textarea
              value={recommendationDescription}
              onChange={(e) => setRecommendationDescription(e.target.value)}
              placeholder="설명"
              rows={4}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <input
              type="text"
              value={recommendationLinkUrl}
              onChange={(e) => setRecommendationLinkUrl(e.target.value)}
              placeholder="링크 URL"
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            />

            <select
              value={recommendationMeetingId}
              onChange={(e) => setRecommendationMeetingId(e.target.value)}
              style={{
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            >
              <option value="">관련 모임 없음</option>
              {meetings.map((meeting) => (
                <option key={meeting.id} value={meeting.id}>
                  {meeting.title}
                </option>
              ))}
            </select>

            <div
              style={{
                display: "grid",
                gap: "10px",
                padding: "12px",
                border: "1px solid #ccc",
                borderRadius: "8px",
              }}
            >
              <input
                ref={recommendationImageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setRecommendationImageFile(e.target.files?.[0] || null)}
              />

              <button
                type="button"
                onClick={handleRecommendationImageUpload}
                disabled={uploadingRecommendationImage}
                style={{
                  padding: "10px 14px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  background: "white",
                  cursor: "pointer",
                }}
              >
                {uploadingRecommendationImage
                  ? "이미지 업로드 중..."
                  : "추천 콘텐츠 이미지 업로드"}
              </button>

              {recommendationImageUrl && (
                <img
                  src={`${API_BASE_URL}${recommendationImageUrl}`}
                  alt="추천 콘텐츠 미리보기"
                  style={{
                    width: "100%",
                    maxWidth: "220px",
                    aspectRatio: "4 / 3",
                    objectFit: "cover",
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                  }}
                />
              )}

              <p style={{ color: "#666", fontSize: "14px" }}>
                이미지를 올리지 않으면 기본 이미지가 사용됩니다.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "12px 16px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              {loading
                ? editingRecommendationId
                  ? "수정 중..."
                  : "생성 중..."
                : editingRecommendationId
                  ? "추천 콘텐츠 수정"
                  : "추천 콘텐츠 생성"}
            </button>

            {editingRecommendationId && (
              <button
                type="button"
                onClick={resetRecommendationForm}
                style={{
                  padding: "12px 16px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  cursor: "pointer",
                  background: "white",
                }}
              >
                수정 취소
              </button>
            )}
          </form>
        </section>

        <section style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "12px" }}>
            추천 콘텐츠 목록
          </h2>

          <div style={{ display: "grid", gap: "12px" }}>
            {!accessToken ? (
              <p>인증 정보를 불러오는 중입니다.</p>
            ) : recommendations.length === 0 ? (
              <p>등록된 추천 콘텐츠가 없습니다.</p>
            ) : null}

            {recommendations.map((item) => (
              <div
                key={item.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "10px",
                  padding: "16px",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div>
                  <p style={{ fontWeight: 700 }}>{item.title}</p>
                  <p style={{ color: "#666", marginTop: "6px" }}>
                    {item.description || "설명 없음"}
                  </p>
                  {item.meeting && (
                    <p style={{ color: "#4b5563", marginTop: "6px", fontSize: "14px" }}>
                      관련 모임: {item.meeting.title}
                    </p>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button type="button" onClick={() => handleStartEditRecommendation(item)}>
                    수정
                  </button>
                  <button type="button" onClick={() => handleDeleteRecommendation(item.id)}>
                    삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {result && (
          <pre
            style={{
              marginTop: "24px",
              padding: "16px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {result}
          </pre>
        )}
      </main>
    </AuthGuard>
  );
}
