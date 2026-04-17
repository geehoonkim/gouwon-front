"use client";

import { useEffect, useRef, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { useAuthStore } from "@/stores/auth-store";

type MeResponse = {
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

export default function MyPage() {
  const { accessToken } = useAuthStore();
  const [nickname, setNickname] = useState("");
  const [oneLineIntro, setOneLineIntro] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadMe = async () => {
    setLoading(true);

    try {
      const data = await apiFetch<MeResponse>("/users/me");
      setNickname(data.profile?.nickname || "");
      setOneLineIntro(data.profile?.oneLineIntro || "");
      setWebsiteUrl(data.profile?.websiteUrl || "");
      setProfileImage(data.profile?.profileImage || "");
      setMessage("");
    } catch (error: any) {
      setMessage(error.message || "내 정보를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMe();
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setSelectedPreview(null);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setSelectedPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [selectedImage]);

  const handleFileSelected = (file: File | null) => {
    setSelectedImage(file);
  };

  const closeUploadModal = () => {
    if (uploadingImage) return;
    setIsUploadModalOpen(false);
    setSelectedImage(null);
    setSelectedPreview(null);
    setIsDragOver(false);
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      setMessage("업로드할 이미지를 먼저 선택해주세요.");
      return;
    }

    if (!accessToken) {
      setMessage("로그인이 필요합니다.");
      return;
    }

    setUploadingImage(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const data = await apiFetch<{
        message: string;
        profileImage: string | null;
      }>("/users/me/profile-image", {
        method: "POST",
        body: formData,
      });

      setProfileImage(data.profileImage || "");
      setMessage("프로필 이미지 업로드 완료");
      closeUploadModal();
    } catch (error: any) {
      setMessage(error.message || "이미지 업로드 실패");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await apiFetch("/users/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          nickname,
          oneLineIntro,
          websiteUrl,
          profileImage,
        }),
      });

      setMessage("프로필 저장 완료");
      await loadMe();
    } catch (error: any) {
      setMessage(error.message || "프로필 저장 실패");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthGuard>
      <main style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 24px" }}>
        <h1 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "24px" }}>
          마이페이지
        </h1>

        {loading ? (
          <p>내 정보를 불러오는 중...</p>
        ) : (
          <div style={{ display: "grid", gap: "24px" }}>
            <section
              style={{
                display: "flex",
                gap: "20px",
                alignItems: "center",
                border: "1px solid #ddd",
                borderRadius: "16px",
                padding: "20px",
              }}
            >
              <img
                src={resolveProfileImage(profileImage)}
                alt="프로필 미리보기"
                style={{
                  width: "96px",
                  height: "96px",
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: "1px solid #ddd",
                  padding: 0,
                  backgroundColor: "#fafafa",
                }}
              />

              <div>
                <p style={{ fontWeight: 700, marginBottom: "8px" }}>
                  멤버 소개 미리보기
                </p>
                <p>{nickname || "닉네임 없음"}</p>
                <p style={{ color: "#666" }}>
                  {oneLineIntro || "한줄소개를 입력하면 멤버 소개 페이지에 노출됩니다."}
                </p>
              </div>
            </section>

            <form
              onSubmit={handleSubmit}
              style={{
                display: "grid",
                gap: "12px",
                border: "1px solid #ddd",
                borderRadius: "16px",
                padding: "20px",
              }}
            >
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임"
                style={{
                  padding: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              />

              <input
                type="text"
                value={oneLineIntro}
                onChange={(e) => setOneLineIntro(e.target.value)}
                placeholder="한줄소개"
                style={{
                  padding: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              />

              <input
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="링크 1개"
                style={{
                  padding: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              />

              <div
                style={{
                  display: "grid",
                  gap: "10px",
                  padding: "12px",
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    background: "white",
                    cursor: "pointer",
                  }}
                >
                  프로필 이미지 업로드
                </button>

                <p style={{ color: "#666", fontSize: "14px" }}>
                  버튼을 누르면 업로드 창이 열리고, 파일 선택이나 드래그 앤 드롭으로 이미지를 올릴 수 있습니다.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: "12px 16px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {saving ? "저장 중..." : "프로필 저장"}
              </button>
            </form>

            {message && <p style={{ color: "#666" }}>{message}</p>}
          </div>
        )}

        {isUploadModalOpen && (
          <div
            onClick={closeUploadModal}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.45)",
              display: "grid",
              placeItems: "center",
              padding: "24px",
              zIndex: 1000,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: "520px",
                backgroundColor: "#fff",
                borderRadius: "20px",
                padding: "24px",
                display: "grid",
                gap: "16px",
                boxShadow: "0 24px 80px rgba(15, 23, 42, 0.18)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ fontSize: "22px", fontWeight: 700 }}>프로필 이미지 업로드</h2>
                  <p style={{ color: "#666", marginTop: "6px" }}>
                    파일을 선택하거나 아래 영역에 드래그해서 올려주세요.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeUploadModal}
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "24px",
                    cursor: "pointer",
                    lineHeight: 1,
                  }}
                >
                  ×
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileSelected(e.target.files?.[0] || null)}
                style={{ display: "none" }}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  handleFileSelected(e.dataTransfer.files?.[0] || null);
                }}
                style={{
                  border: isDragOver ? "2px solid #111827" : "2px dashed #cbd5e1",
                  borderRadius: "16px",
                  padding: "28px",
                  display: "grid",
                  gap: "14px",
                  justifyItems: "center",
                  textAlign: "center",
                  backgroundColor: isDragOver ? "#f8fafc" : "#ffffff",
                }}
              >
                <div
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "999px",
                    overflow: "hidden",
                    border: "1px solid #ddd",
                    backgroundColor: "#fafafa",
                  }}
                >
                  <img
                    src={selectedPreview || resolveProfileImage(profileImage)}
                    alt="업로드 미리보기"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>

                <div style={{ display: "grid", gap: "6px" }}>
                  <p style={{ fontWeight: 700 }}>
                    {selectedImage ? selectedImage.name : "이미지를 여기로 드래그하세요"}
                  </p>
                  <p style={{ color: "#666" }}>
                    또는 아래 버튼을 눌러 파일을 선택할 수 있어요.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                  }}
                >
                  파일 선택
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={closeUploadModal}
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    backgroundColor: "#fff",
                    cursor: "pointer",
                  }}
                >
                  취소
                </button>

                <button
                  type="button"
                  onClick={handleImageUpload}
                  disabled={uploadingImage || !selectedImage}
                  style={{
                    padding: "10px 14px",
                    border: "none",
                    borderRadius: "8px",
                    backgroundColor: "#111827",
                    color: "#fff",
                    cursor: uploadingImage || !selectedImage ? "not-allowed" : "pointer",
                    opacity: uploadingImage || !selectedImage ? 0.6 : 1,
                  }}
                >
                  {uploadingImage ? "업로드 중..." : "업로드"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
